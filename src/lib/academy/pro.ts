import cases from "./pro-cases.json";
import type {
  LearningPathSpec,
  LearningCourseSpec,
  RoomPlanSpec,
} from "./types";
export const tracks = cases.map((item, i) => ({
  ...item,
  code: "LAB" + (i + 18),
  area: i < 20 ? "security" : i === 20 ? "english" : i === 21 ? "game" : "ads",
}));
export const proPaths: LearningPathSpec[] = tracks.map((item, i) => ({
  id: "path-" + (i + 18),
  order: i + 18,
  slug: item.slug,
  title: item.vi,
  shortTitle: item.vi,
  summary: item.en + " · " + item.context,
  goalTags:
    item.area === "security"
      ? ["security", "explore"]
      : item.area === "game"
        ? ["code", "explore"]
        : ["explore"],
  courseCodes: [item.code],
  accent: "sky",
  securityFocus: i < 20,
}));
export const proCourses: LearningCourseSpec[] = tracks.map((t) => ({
  code: t.code,
  slug: t.slug,
  pathSlug: t.slug,
  title: t.vi,
  level: "chuyen-sau",
  summary: t.en + " · " + t.context,
  deliverable: t.project[0],
  skills: t.steps.map((s) => s[0]),
  prerequisiteSkillIds: [],
  prerequisiteCourseCodes: [],
  publishStatus: "published",
  openRoomsCount: 1,
  plannedRoomsCount: 1,
  estimatedMinutes: 30,
  certificateNote: "Bài luyện tập không cấp chứng nhận.",
}));
export const proRooms: RoomPlanSpec[] = tracks.map((t) => ({
  id: t.code + "-01",
  slug: t.code.toLowerCase() + "-01",
  course: t.code,
  module: t.en,
  title: t.vi,
  minutes: 30,
  input: t.trace,
  task: t.context,
  acceptance: t.project[0],
  milestone: "M5",
  status: "published",
}));
