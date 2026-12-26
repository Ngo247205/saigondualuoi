import {
  migrateAndParseProject,
  type VideoProject,
} from "./schema";

const DB_NAME = "saigondualuoi_video_studio";
const DB_VERSION = 1;
const STORE_PROJECTS = "projects";
const STORE_BLOBS = "blobs";

export interface StoredProjectRecord {
  storageKey: string; // `${namespace}:${projectId}`
  namespace: string;
  projectId: string;
  updatedAt: string;
  project: VideoProject;
}

export interface StoredBlobRecord {
  blobKey: string; // `${namespace}:${assetId}`
  namespace: string;
  assetId: string;
  mimeType: string;
  sizeBytes: number;
  blob: Blob;
}

export interface StorageQuotaInfo {
  usageBytes: number | null;
  quotaBytes: number | null;
  percentUsed: number | null;
  isLowSpace: boolean;
}

export function resolveDraftNamespace(userId: string | null | undefined): string {
  const clean = (userId ?? "").trim();
  return clean ? `user_${clean}` : "guest";
}

function projectKey(namespace: string, projectId: string): string {
  return `${namespace}:${projectId}`;
}

function blobKey(namespace: string, assetId: string): string {
  return `${namespace}:${assetId}`;
}

function openStudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("Trình duyệt không hỗ trợ IndexedDB."));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
        const store = db.createObjectStore(STORE_PROJECTS, {
          keyPath: "storageKey",
        });
        store.createIndex("by_namespace", "namespace", { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_BLOBS)) {
        const blobs = db.createObjectStore(STORE_BLOBS, { keyPath: "blobKey" });
        blobs.createIndex("by_namespace", "namespace", { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("Không mở được kho bản nháp IndexedDB."));
  });
}

export async function estimateStudioQuota(): Promise<StorageQuotaInfo> {
  try {
    if (typeof navigator === "undefined" || !navigator.storage?.estimate) {
      return { usageBytes: null, quotaBytes: null, percentUsed: null, isLowSpace: false };
    }
    const { usage = 0, quota = 0 } = await navigator.storage.estimate();
    const percentUsed = quota > 0 ? Math.min(100, Math.round((usage / quota) * 100)) : null;
    const freeBytes = quota > 0 ? quota - usage : Infinity;
    return {
      usageBytes: usage,
      quotaBytes: quota,
      percentUsed,
      isLowSpace: (percentUsed !== null && percentUsed >= 85) || freeBytes < 80 * 1024 * 1024,
    };
  } catch {
    return { usageBytes: null, quotaBytes: null, percentUsed: null, isLowSpace: false };
  }
}

export function isQuotaError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const name = (err as { name?: string }).name ?? "";
  const msg = String((err as { message?: string }).message ?? "");
  return (
    name === "QuotaExceededError" ||
    name === "NS_ERROR_DOM_QUOTA_REACHED" ||
    /quota/i.test(msg)
  );
}

export async function saveProjectDraft(
  namespace: string,
  project: VideoProject,
): Promise<void> {
  const db = await openStudioDb();
  try {
    const record: StoredProjectRecord = {
      storageKey: projectKey(namespace, project.id),
      namespace,
      projectId: project.id,
      updatedAt: project.updatedAt || new Date().toISOString(),
      project,
    };
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, "readwrite");
      tx.objectStore(STORE_PROJECTS).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("Lưu bản nháp thất bại."));
      tx.onabort = () => reject(tx.error ?? new Error("Lưu bản nháp bị hủy (hết dung lượng?)."));
    });
  } finally {
    db.close();
  }
}

export async function saveAssetBlob(
  namespace: string,
  assetId: string,
  blob: Blob,
): Promise<void> {
  const db = await openStudioDb();
  try {
    const record: StoredBlobRecord = {
      blobKey: blobKey(namespace, assetId),
      namespace,
      assetId,
      mimeType: blob.type || "application/octet-stream",
      sizeBytes: blob.size,
      blob,
    };
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_BLOBS, "readwrite");
      tx.objectStore(STORE_BLOBS).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("Lưu tệp media vào bộ nhớ cục bộ thất bại."));
      tx.onabort = () => reject(tx.error ?? new Error("Hết dung lượng lưu trữ cục bộ."));
    });
  } finally {
    db.close();
  }
}

export async function loadAssetBlob(
  namespace: string,
  assetId: string,
): Promise<Blob | null> {
  const db = await openStudioDb();
  try {
    return await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE_BLOBS, "readonly");
      const req = tx.objectStore(STORE_BLOBS).get(blobKey(namespace, assetId));
      req.onsuccess = () => {
        const rec = req.result as StoredBlobRecord | undefined;
        resolve(rec?.blob ?? null);
      };
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

export async function listProjectDrafts(namespace: string): Promise<VideoProject[]> {
  const db = await openStudioDb();
  try {
    const records = await new Promise<StoredProjectRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, "readonly");
      const index = tx.objectStore(STORE_PROJECTS).index("by_namespace");
      const req = index.getAll(IDBKeyRange.only(namespace));
      req.onsuccess = () => resolve((req.result as StoredProjectRecord[]) ?? []);
      req.onerror = () => reject(req.error);
    });
    const parsed: VideoProject[] = [];
    for (const rec of records) {
      try {
        parsed.push(migrateAndParseProject(rec.project));
      } catch {
        // Ignore corrupted records gracefully
      }
    }
    parsed.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    return parsed;
  } finally {
    db.close();
  }
}

export async function loadProjectWithBlobs(
  namespace: string,
  projectId: string,
): Promise<{
  project: VideoProject;
  blobs: Map<string, Blob>;
  missingAssetIds: string[];
} | null> {
  const db = await openStudioDb();
  try {
    const rec = await new Promise<StoredProjectRecord | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, "readonly");
      const req = tx.objectStore(STORE_PROJECTS).get(projectKey(namespace, projectId));
      req.onsuccess = () => resolve(req.result as StoredProjectRecord | undefined);
      req.onerror = () => reject(req.error);
    });
    if (!rec) return null;

    const project = migrateAndParseProject(rec.project);
    const blobs = new Map<string, Blob>();
    const missingAssetIds: string[] = [];

    for (const asset of project.assets) {
      const blob = await new Promise<Blob | null>((resolve, reject) => {
        const tx = db.transaction(STORE_BLOBS, "readonly");
        const req = tx.objectStore(STORE_BLOBS).get(blobKey(namespace, asset.id));
        req.onsuccess = () => {
          const b = req.result as StoredBlobRecord | undefined;
          resolve(b?.blob ?? null);
        };
        req.onerror = () => reject(req.error);
      });
      if (blob) {
        blobs.set(asset.id, blob);
      } else {
        missingAssetIds.push(asset.id);
      }
    }

    const updatedProject: VideoProject = {
      ...project,
      assets: project.assets.map((a) => ({
        ...a,
        missing: missingAssetIds.includes(a.id),
      })),
    };

    return { project: updatedProject, blobs, missingAssetIds };
  } finally {
    db.close();
  }
}

export async function deleteProjectDraft(
  namespace: string,
  projectId: string,
): Promise<void> {
  const db = await openStudioDb();
  try {
    // Also clean up orphaned blobs not referenced by any remaining project in this namespace
    const remaining = await new Promise<StoredProjectRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, "readonly");
      const req = tx
        .objectStore(STORE_PROJECTS)
        .index("by_namespace")
        .getAll(IDBKeyRange.only(namespace));
      req.onsuccess = () => resolve((req.result as StoredProjectRecord[]) ?? []);
      req.onerror = () => reject(req.error);
    });

    const target = remaining.find((r) => r.projectId === projectId);
    const keepAssetIds = new Set<string>();
    for (const r of remaining) {
      if (r.projectId === projectId) continue;
      for (const a of r.project.assets ?? []) keepAssetIds.add(a.id);
    }

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_PROJECTS, STORE_BLOBS], "readwrite");
      tx.objectStore(STORE_PROJECTS).delete(projectKey(namespace, projectId));
      if (target) {
        for (const asset of target.project.assets ?? []) {
          if (!keepAssetIds.has(asset.id)) {
            tx.objectStore(STORE_BLOBS).delete(blobKey(namespace, asset.id));
          }
        }
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
