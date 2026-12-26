import manifestRaw from "./artwork-manifest.json";

export interface CourseArtworkEntry {
  courseCode: string;
  facultyId: string;
  iconId: string;
  icon: string;
  iconSha256: string;
  coverSm: string;
  coverLg: string;
  coverSmSha256: string;
  coverLgSha256: string;
  width: number;
  height: number;
  smWidth: number;
  smHeight: number;
  alt: {
    vi: string;
    en: string;
  };
  source: string;
  license: string;
  demoRoomSlug: string | null;
  status: "published" | "planned";
}

export const COURSE_ARTWORK_MANIFEST = manifestRaw as Record<
  string,
  CourseArtworkEntry
>;

export function getCourseArtwork(courseCode: string): CourseArtworkEntry | null {
  return COURSE_ARTWORK_MANIFEST[courseCode] ?? null;
}
