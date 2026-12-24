export type CourseLevel = "co-ban" | "trung-cap" | "chuyen-sau";
export type RoomMilestone = "M1" | "M3" | "M4" | "M5";
export type ContentPublishStatus = "published" | "planned";
export type ExerciseKind = "html_structure" | "js_contract" | "sec_simulation";
export type LearnerGoalId = "web" | "code" | "security" | "explore";

export interface LearningPathSpec {
  id: string;
  order: number;
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  goalTags: LearnerGoalId[];
  courseCodes: string[];
  accent: "teal" | "sky" | "amber" | "indigo" | "emerald";
  securityFocus?: boolean;
}

export interface LearningCourseSpec {
  code: string;
  slug: string;
  pathSlug: string;
  title: string;
  level: CourseLevel;
  summary: string;
  deliverable: string;
  prerequisiteSkillIds: string[];
  prerequisiteCourseCodes: string[];
  publishStatus: ContentPublishStatus;
  openRoomsCount: number;
  plannedRoomsCount: number;
  estimatedMinutes: number;
  projectSummary?: string;
  examSummary?: string;
  certificateNote: string;
}

export interface RoomPlanSpec {
  id: string;
  slug: string;
  course: string;
  module: string;
  minutes: number;
  title: string;
  input: string;
  task: string;
  acceptance: string;
  milestone: RoomMilestone;
  status: ContentPublishStatus;
  exerciseKind?: ExerciseKind;
}

export interface RoomHint {
  level: 1 | 2 | 3;
  title: string;
  body: string;
  exampleCode?: string;
}

export interface RoomStepSpec {
  id: string;
  order: number;
  title: string;
  description: string;
  points: number;
  mandatory: boolean;
}

export interface SelfCheckSpec {
  question: string;
  options: { id: string; label: string; isCorrect: boolean; explanation: string }[];
}

export interface LearningSourceRef {
  label: string;
  url: string;
  accessedOn: string;
  note: string;
}

export interface M1RoomContent {
  id: "WEB1-01" | "JS1-01" | "SEC1-01";
  slug: "web1-01" | "js1-01" | "sec1-01";
  courseCode: "WEB1" | "JS1" | "SEC1";
  pathSlug: string;
  title: string;
  module: string;
  minutes: number;
  exerciseKind: ExerciseKind;
  version: string;
  objective: string;
  prerequisitesNote: string;
  openingScenario: string;
  conceptBlocks: { heading: string; body: string }[];
  glossary: { term: string; meaning: string }[];
  workedExample: {
    title: string;
    context: string;
    code?: string;
    takeaway: string;
  };
  starterCode: string;
  steps: RoomStepSpec[];
  commonMistakes: string[];
  hints: [RoomHint, RoomHint, RoomHint];
  selfCheck: SelfCheckSpec;
  transferChallenge: {
    title: string;
    prompt: string;
    guidance: string;
  };
  reviewLinks: { label: string; href: string }[];
  sources: LearningSourceRef[];
}

export interface CriterionResult {
  id: string;
  label: string;
  passed: boolean;
  mandatory: boolean;
  points: number;
  maxPoints: number;
  feedback: string;
  highlight?: string;
  pendingManualReview?: boolean;
}

export interface EvaluationSummary {
  roomId: string;
  passed: boolean;
  score: number;
  maxScore: number;
  mandatoryPassed: boolean;
  criteria: CriterionResult[];
  warnings: string[];
  summary: string;
  evaluatedAt: string;
  mode: "local_practice";
}
