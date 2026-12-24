"use client";

import * as React from "react";
import Link from "next/link";
import { Download, Trash2, ShieldCheck, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const PREFS_STORAGE_PREFIX = "saigondualuoi:academy:privacy:";
const DRAFT_PREFIX = "saigondualuoi:academy:draft:";

interface LearningPrivacyPrefs {
  saveLocalDrafts: boolean;
  showProgressSummary: boolean;
  defaultCertificateSharing: "private";
}

export function PrivacySettings({ userId }: { userId: string; initial?: unknown; available?: boolean }) {
  const [prefs, setPrefs] = React.useState<LearningPrivacyPrefs>({
    saveLocalDrafts: true,
    showProgressSummary: true,
    defaultCertificateSharing: "private",
  });
  const [status, setStatus] = React.useState("");

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(`${PREFS_STORAGE_PREFIX}${userId}`);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<LearningPrivacyPrefs>;
        setPrefs({
          saveLocalDrafts: parsed.saveLocalDrafts ?? true,
          showProgressSummary: parsed.showProgressSummary ?? true,
          defaultCertificateSharing: "private",
        });
      }
    } catch {
      // Ignore storage access errors
    }
  }, [userId]);

  const savePrefs = () => {
    try {
      localStorage.setItem(`${PREFS_STORAGE_PREFIX}${userId}`, JSON.stringify(prefs));
      setStatus("Đã lưu tùy chọn quyền riêng tư học tập trên thiết bị này.");
    } catch {
      setStatus("Không thể lưu tùy chọn vào bộ nhớ trình duyệt.");
    }
  };

  const exportLocalLearningData = () => {
    try {
      const drafts: Record<string, unknown> = {};
      for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i);
        if (key && key.startsWith(DRAFT_PREFIX)) {
          const val = localStorage.getItem(key);
          drafts[key] = val ? JSON.parse(val) : null;
        }
      }
      const payload = {
        exportedAt: new Date().toISOString(),
        scope: "local_device_practice_only",
        preferences: prefs,
        drafts,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `saigondualuoi-learning-data-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setStatus("Đã xuất dữ liệu bản nháp và tùy chọn học tập cục bộ (không chứa đề ẩn).");
    } catch {
      setStatus("Không thể xuất dữ liệu cục bộ lúc này.");
    }
  };

  const clearLocalDrafts = () => {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i);
        if (key && key.startsWith(DRAFT_PREFIX)) keysToRemove.push(key);
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
      setStatus(`Đã xóa ${keysToRemove.length} bản nháp thực hành trên thiết bị này.`);
    } catch {
      setStatus("Không thể xóa bản nháp trên thiết bị này.");
    }
  };

  return (
    <section className="mx-auto max-w-2xl space-y-5">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">Quyền riêng tư &amp; Dữ liệu học tập</h1>
        <p className="text-sm text-muted-foreground">
          Kiểm soát cách lưu bản nháp bài học, chia sẻ chứng nhận nội bộ và yêu cầu hỗ trợ dữ liệu cũ.
        </p>
      </div>

      <Card className="space-y-5 p-5">
        <label className="flex items-start justify-between gap-4 text-sm">
          <div>
            <strong className="block font-semibold">Lưu nháp thực hành trên thiết bị</strong>
            <span className="text-xs text-muted-foreground">
              Giữ lại mã nguồn và bước làm dở trên trình duyệt khi tải lại trang. Tắt nếu bạn đang dùng máy tính chung.
            </span>
          </div>
          <input
            type="checkbox"
            checked={prefs.saveLocalDrafts}
            onChange={(e) => setPrefs((p) => ({ ...p, saveLocalDrafts: e.target.checked }))}
            className="mt-1 h-4 w-4 accent-teal-600"
          />
        </label>

        <label className="flex items-start justify-between gap-4 text-sm">
          <div>
            <strong className="block font-semibold">Hiển thị tóm tắt tiến độ cá nhân</strong>
            <span className="text-xs text-muted-foreground">
              Chỉ hiển thị cho riêng bạn trên thiết bị; không có bảng xếp hạng công khai.
            </span>
          </div>
          <input
            type="checkbox"
            checked={prefs.showProgressSummary}
            onChange={(e) => setPrefs((p) => ({ ...p, showProgressSummary: e.target.checked }))}
            className="mt-1 h-4 w-4 accent-teal-600"
          />
        </label>

        <div className="rounded-xl border bg-muted/40 p-4 text-sm">
          <p className="flex items-center gap-2 font-semibold">
            <ShieldCheck className="h-4 w-4 text-teal-600" aria-hidden="true" />
            Chia sẻ chứng nhận hoàn thành
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Mặc định mọi chứng nhận hoàn thành đều ở trạng thái <strong>riêng tư</strong>. Chỉ khi
            bạn chủ động bật xác minh công khai tại trang{" "}
            <Link href="/learn/certificates" className="font-medium text-teal-700 underline dark:text-teal-300">
              Chứng nhận của tôi
            </Link>{" "}
            thì liên kết QR xác minh tối thiểu mới có hiệu lực.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={savePrefs} className="bg-teal-600 text-white hover:bg-teal-700">
            Lưu tùy chọn
          </Button>
          <Button type="button" variant="outline" onClick={exportLocalLearningData}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Xuất dữ liệu học cục bộ (JSON)
          </Button>
          <Button type="button" variant="outline" onClick={clearLocalDrafts}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Xóa nháp trên máy này
          </Button>
        </div>

        {status ? (
          <p role="status" className="text-sm font-medium text-teal-700 dark:text-teal-300">
            {status}
          </p>
        ) : null}
      </Card>

      <Card className="space-y-2 border-amber-500/30 bg-amber-500/5 p-5 text-sm">
        <p className="flex items-center gap-2 font-semibold">
          <Info className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          Về dữ liệu mạng xã hội cũ
        </p>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Các tính năng bảng tin, tin nhắn, bạn bè, thước phim và mua sắm đã được tạm ngừng trên
          giao diện để tập trung vào nền tảng học CNTT. Dữ liệu cũ không bị xóa tự động và việc ẩn
          giao diện không tự thay đổi bản sao dữ liệu từng được chia sẻ trước đó. Nếu bạn cần xuất
          hoặc yêu cầu xử lý dữ liệu cũ, hãy gửi phiếu hỗ trợ từ nút <strong>Hỗ trợ</strong> hoặc
          xem{" "}
          <Link href="/policies/privacy" className="underline">
            Chính sách quyền riêng tư
          </Link>
          .
        </p>
      </Card>
    </section>
  );
}
