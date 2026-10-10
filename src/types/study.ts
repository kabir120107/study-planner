export type Language = "en" | "hi" | "te";
export type ThemeMode = "light" | "dark" | "system";

export type StudyDay =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export interface StudyDayMeta {
  day: StudyDay;
  shortName: string;
  dateIso: string;
  dateFormatted: string;
  dayIndex: number;
}

export type PriorityLevel = "High" | "Medium" | "Low";

export type TaskStatus = "To Perform" | "In Focus" | "Completed";

export type TaskType = "Assignment" | "Project" | "Reading" | "Exam Revision" | "Homework";

export type SubjectColor = "indigo" | "emerald" | "amber" | "rose" | "purple" | "cyan" | "blue";

export interface StudyTask {
  id: string;
  subjectId: string;
  title: string;
  priority: PriorityLevel;
  status: TaskStatus;
  type?: TaskType;
  estimatedMinutes: number;
  category: string;
  dueDate: string;
}

export interface AiSubjectBrief {
  overview: string;
  keyConcepts: string[];
  examPitfall: string;
  studyStrategy: string;
}

export interface QuizQuestion {
  id: string;
  subjectId: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: string;
}

export interface SubjectCourse {
  id: string;
  name: string;
  code: string;
  instructor?: string;
  color?: SubjectColor;
  assignedDay: StudyDay; // Strict single-day non-repeating rule
  originalDay: StudyDay;
  dueDate: string;
  examDate?: string;
  targetHours: number;
  completedHours: number;
  priority: PriorityLevel;
  masteryScore: number;
  missedCount: number;
  aiBrief: AiSubjectBrief;
  tasks: StudyTask[];
  quizQuestions: QuizQuestion[];
}

export interface ScheduleChangeLog {
  id: string;
  timestamp: string;
  missedDay: StudyDay;
  subjectName: string;
  previousDay: StudyDay;
  newDay: StudyDay;
  mode: "cascade" | "buffer";
  summary: string;
}

export interface StudentUser {
  name: string;
  email: string;
  studentId: string;
  major: string;
  term: string;
  studyFileStatus: "imported_now" | "import_later" | "pending";
  importedFileName?: string;
  isAuthenticated: boolean;
  hasCompletedSetup: boolean;
}

export interface StudyMaterial {
  id: string;
  subjectId: string; // Course ID or "general"
  fileName: string;
  title: string;
  fileSizeFormatted: string;
  fileType: "pdf" | "docx" | "txt" | "slides" | "notes";
  uploadDate: string;
  summary?: string;
  textContent?: string;
  pageCount?: number;
}

export interface StudySessionRecord {
  id: string;
  subjectId: string;
  subjectName: string;
  materialId?: string;
  materialTitle?: string;
  durationMinutes: number;
  completedAt: string;
}

export type NavTab =
  | "dashboard"
  | "schedule"
  | "pomodoro"
  | "analytics"
  | "quiz";

export type WorkspaceView = "planner" | "analytics" | "quiz";
