import { useEffect, useState } from "react";
import {
  Globe,
  GraduationCap,
  LogOut,
  Menu,
  Moon,
  Plus,
  Sun,
  Monitor,
  Upload,
} from "lucide-react";
import { MyStudyLifeDashboard } from "./components/MyStudyLifeDashboard";
import { MyStudyLifeLanding } from "./components/MyStudyLifeLanding";
import {
  MyStudyLifeSidebar,
  MyStudyLifeMobileNav,
} from "./components/MyStudyLifeSidebar";
import { Page2Setup } from "./components/Page2Setup";
import { PomodoroTimer } from "./components/PomodoroTimer";
import { ScheduleTimetable } from "./components/ScheduleTimetable";
import { AnalyticsTableAndGraphs } from "./components/AnalyticsTableAndGraphs";
import { StudyQuizGame } from "./components/StudyQuizGame";
import { ImportStudyMaterialModal } from "./components/ImportStudyMaterialModal";
import {
  SAMPLE_COURSES,
  SAMPLE_STUDY_MATERIALS,
  STUDY_DAYS_ORDER,
} from "./data/initialStudyData";
import {
  Language,
  NavTab,
  QuizQuestion,
  ScheduleChangeLog,
  StudentUser,
  StudyDay,
  StudyMaterial,
  SubjectCourse,
  ThemeMode,
} from "./types/study";
import { getT } from "./utils/i18n";
import { applyTheme, getSavedTheme } from "./utils/theme";

const STORAGE_KEY = "mystudylife_app_v2";
const LANG_STORAGE_KEY = "mystudylife_lang_v1";
const MATERIALS_STORAGE_KEY = "mystudylife_materials_v1";

// Helper to generate initial domain questions based on subject name
function generateInitialSubjectQuizQuestions(newId: string, subjectName: string): QuizQuestion[] {
  const s = subjectName.toLowerCase();

  if (s.includes("algorithm") || s.includes("data") || s.includes("computer") || s.includes("code") || s.includes("program")) {
    return [
      {
        id: `q-${newId}-1`,
        subjectId: newId,
        question: `In ${subjectName}, which data structure provides O(1) average-time complexity for key insertion and retrieval?`,
        options: [
          "Hash Table with uniform hashing",
          "Balanced Binary Search Tree (AVL)",
          "Singly Linked List",
          "Binary Max-Heap",
        ],
        correctIndex: 0,
        explanation: "Hash tables achieve average O(1) lookup and insertion when key collisions are minimized.",
        difficulty: "Core",
      },
      {
        id: `q-${newId}-2`,
        subjectId: newId,
        question: `What is the theoretical worst-case time complexity lower bound for comparison-based sorting algorithms?`,
        options: ["Ω(n log n)", "Ω(n)", "Ω(log n)", "Ω(n²)"],
        correctIndex: 0,
        explanation: "By decision-tree lower bound theory, comparison-based sorts require at least Ω(n log n) operations.",
        difficulty: "Synthesis",
      },
    ];
  }

  if (s.includes("math") || s.includes("algebra") || s.includes("calculus") || s.includes("statistic")) {
    return [
      {
        id: `q-${newId}-1`,
        subjectId: newId,
        question: `In ${subjectName}, for an m × n matrix A, what does the Rank-Nullity Theorem state?`,
        options: [
          "rank(A) + nullity(A) = n (number of columns)",
          "rank(A) + nullity(A) = m (number of rows)",
          "rank(A) × nullity(A) = det(A)",
          "rank(A) - nullity(A) = 0",
        ],
        correctIndex: 0,
        explanation: "The Rank-Nullity Theorem states that dimension of column space plus dimension of null space equals total number of columns n.",
        difficulty: "Core",
      },
      {
        id: `q-${newId}-2`,
        subjectId: newId,
        question: `If a square matrix A has eigenvalue λ with eigenvector v, what is A² v?`,
        options: ["λ² v", "2λ v", "λ v", "v / λ"],
        correctIndex: 0,
        explanation: "A² v = A(Av) = A(λv) = λ(Av) = λ(λv) = λ² v.",
        difficulty: "Applied",
      },
    ];
  }

  if (s.includes("physic") || s.includes("mechanic")) {
    return [
      {
        id: `q-${newId}-1`,
        subjectId: newId,
        question: `In ${subjectName}, what physical quantity is conserved when a system experiences zero net external torque?`,
        options: [
          "Total angular momentum",
          "Kinetic energy only",
          "Linear acceleration",
          "Centripetal force",
        ],
        correctIndex: 0,
        explanation: "Zero net external torque implies dL/dt = 0, conserving total angular momentum.",
        difficulty: "Core",
      },
    ];
  }

  // Universal subject question testing actual methodology
  return [
    {
      id: `q-${newId}-1`,
      subjectId: newId,
      question: `In the study of ${subjectName}, which methodology is essential for validating foundational claims?`,
      options: [
        "Formulating testable hypotheses and verifying against empirical observations",
        "Accepting initial assumptions without testing edge cases",
        "Relying solely on subjective consensus without repeatable verification",
        "Rejecting counter-examples that conflict with preliminary intuition",
      ],
      correctIndex: 0,
      explanation: `Rigorous academic inquiry in ${subjectName} requires empirical verification, consistency checks, and testing boundary edge cases.`,
      difficulty: "Core",
    },
    {
      id: `q-${newId}-2`,
      subjectId: newId,
      question: `When analyzing key theoretical models in ${subjectName}, what defines a primary governing invariant?`,
      options: [
        "A foundational condition or property that remains conserved across state transitions",
        "A cosmetic formatting rule for final written presentations",
        "A random variable altered arbitrarily during calculations",
        "A temporary simplification discarded in advanced derivations",
      ],
      correctIndex: 0,
      explanation: `An invariant is a governing property or conservation law that holds true throughout transformations in ${subjectName}.`,
      difficulty: "Applied",
    },
  ];
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY) as Language | null;
      if (saved === "en" || saved === "hi" || saved === "te") return saved;
    } catch {
      // ignore
    }
    return "en";
  });

  const [themeMode, setThemeMode] = useState<ThemeMode>(getSavedTheme);

  useEffect(() => {
    applyTheme(themeMode);
  }, [themeMode]);

  const handleLanguageChange = (newLang: Language) => {
    setLang(newLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, newLang);
    } catch {
      // ignore
    }
  };

  const handleThemeChange = (newMode: ThemeMode) => {
    setThemeMode(newMode);
    applyTheme(newMode);
  };

  const [student, setStudent] = useState<StudentUser>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.student) return parsed.student;
      }
    } catch {
      // ignore
    }
    return {
      name: "",
      email: "",
      studentId: "",
      major: "",
      term: "",
      studyFileStatus: "import_later",
      isAuthenticated: false,
      hasCompletedSetup: false,
    };
  });

  // Start with only user-entered courses (empty by default)
  const [courses, setCourses] = useState<SubjectCourse[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.courses)) return parsed.courses;
      }
    } catch {
      // ignore
    }
    return [];
  });

  // Imported Study Materials State
  const [materials, setMaterials] = useState<StudyMaterial[]>(() => {
    try {
      const saved = localStorage.getItem(MATERIALS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return SAMPLE_STUDY_MATERIALS;
  });

  // Mobile Drawer & Modals state
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importTargetSubjectId, setImportTargetSubjectId] = useState<string>("");

  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>("");
  const [scheduleLogs, setScheduleLogs] = useState<ScheduleChangeLog[]>([]);

  useEffect(() => {
    if (courses.length > 0 && (!selectedSubjectId || !courses.some((c) => c.id === selectedSubjectId))) {
      setSelectedSubjectId(courses[0].id);
    }
  }, [courses, selectedSubjectId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ student, courses }));
    } catch {
      // ignore
    }
  }, [student, courses]);

  useEffect(() => {
    try {
      localStorage.setItem(MATERIALS_STORAGE_KEY, JSON.stringify(materials));
    } catch {
      // ignore
    }
  }, [materials]);

  // Auth Handler
  const handleAuthSuccess = (authUser: StudentUser) => {
    setStudent(authUser);
  };

  const handleLogout = () => {
    setStudent({
      name: "",
      email: "",
      studentId: "",
      major: "",
      term: "",
      studyFileStatus: "import_later",
      isAuthenticated: false,
      hasCompletedSetup: false,
    });
    setIsMobileDrawerOpen(false);
  };

  // Import Material Handler
  const handleImportMaterial = (newMaterial: StudyMaterial) => {
    setMaterials((prev) => [newMaterial, ...prev]);
  };

  const handleOpenImportModal = (subjectId?: string) => {
    setImportTargetSubjectId(subjectId || selectedSubjectId || courses[0]?.id || "general");
    setIsImportModalOpen(true);
  };

  // Add course to single-day non-repeating slot (NO CRS-890 codes, only subject name)
  const handleAddCourse = (
    newCourseInput: Omit<
      SubjectCourse,
      | "id"
      | "originalDay"
      | "completedHours"
      | "masteryScore"
      | "missedCount"
      | "aiBrief"
      | "tasks"
      | "quizQuestions"
    >
  ) => {
    const newId = `subj-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const subjectName = newCourseInput.name;

    const initialQuizQuestions = generateInitialSubjectQuizQuestions(newId, subjectName);

    const createdCourse: SubjectCourse = {
      ...newCourseInput,
      id: newId,
      code: subjectName, // Display only subject name everywhere
      originalDay: newCourseInput.assignedDay,
      completedHours: 0,
      masteryScore: 72,
      missedCount: 0,
      aiBrief: {
        overview: `${subjectName} is scheduled exclusively on ${newCourseInput.assignedDay} before the due date ${newCourseInput.dueDate}.`,
        keyConcepts: [
          `Fundamental theorem and definition models for ${subjectName}`,
          `Analytical problem solving and edge-case validation`,
          `Practical assessment problem synthesis`,
        ],
        examPitfall: `Always verify boundary edge cases and domain constraints before finalizing calculations.`,
        studyStrategy: `Dedicate ${newCourseInput.assignedDay} to 45 minutes of active derivation, followed by timed problem sets.`,
      },
      tasks: [],
      quizQuestions: initialQuizQuestions,
    };

    setCourses((prev) => {
      const occupiedDays = new Set(prev.map((c) => c.assignedDay));
      const openDay =
        STUDY_DAYS_ORDER.find((d) => !occupiedDays.has(d)) || "Sunday";

      const updated = prev.map((c) => {
        if (c.assignedDay === createdCourse.assignedDay) {
          return { ...c, assignedDay: openDay };
        }
        return c;
      });

      return [...updated, createdCourse];
    });
    setSelectedSubjectId(newId);
  };

  const handleRemoveCourse = (courseId: string) => {
    setCourses((prev) => {
      const next = prev.filter((c) => c.id !== courseId);
      if (selectedSubjectId === courseId && next.length > 0) {
        setSelectedSubjectId(next[0].id);
      }
      return next;
    });
  };

  const handleLoadSampleCourses = () => {
    setCourses(SAMPLE_COURSES);
    setMaterials(SAMPLE_STUDY_MATERIALS);
    setSelectedSubjectId(SAMPLE_COURSES[0].id);
  };

  const handleFinishSetup = () => {
    setStudent((prev) => ({ ...prev, hasCompletedSetup: true }));
    setActiveTab("dashboard");
  };

  // Drag and drop day swap
  const handleSwapOrMoveSubjectDay = (subjectId: string, targetDay: StudyDay) => {
    setCourses((prev) => {
      const moving = prev.find((c) => c.id === subjectId);
      if (!moving || moving.assignedDay === targetDay) return prev;

      const sourceDay = moving.assignedDay;
      const occupying = prev.find((c) => c.assignedDay === targetDay && c.id !== subjectId);

      return prev.map((c) => {
        if (c.id === subjectId) return { ...c, assignedDay: targetDay };
        if (occupying && c.id === occupying.id) return { ...c, assignedDay: sourceDay };
        return c;
      });
    });
  };

  // Missed Day to Study Action: Cascade or Buffer Reassignment
  const handleTriggerMissedDay = (missedDay: StudyDay, mode: "cascade" | "buffer") => {
    setCourses((prev) => {
      const missedCourse = prev.find((c) => c.assignedDay === missedDay);
      if (!missedCourse) return prev;

      const occupied = new Set(prev.map((c) => c.assignedDay));
      const openDays = STUDY_DAYS_ORDER.filter((d) => !occupied.has(d));
      const timeLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

      if (mode === "buffer" || openDays.length === 0) {
        const targetOpenDay = openDays[0] || "Sunday";
        const log: ScheduleChangeLog = {
          id: `log-${Date.now()}`,
          timestamp: timeLabel,
          missedDay,
          subjectName: missedCourse.name,
          previousDay: missedDay,
          newDay: targetOpenDay,
          mode: "buffer",
          summary: `Missed ${missedDay}: Reassigned ${missedCourse.name} to ${targetOpenDay}.`,
        };
        setScheduleLogs((l) => [log, ...l]);

        return prev.map((c) => {
          if (c.id === missedCourse.id) {
            return {
              ...c,
              assignedDay: targetOpenDay,
              missedCount: c.missedCount + 1,
              priority: "High",
            };
          }
          if (c.assignedDay === targetOpenDay) {
            return { ...c, assignedDay: missedDay };
          }
          return c;
        });
      }

      // Cascade Mode: shift missed subject and consecutive subsequent days by +1
      const startIdx = STUDY_DAYS_ORDER.indexOf(missedDay);
      const chain: StudyDay[] = [];
      let i = startIdx;
      while (i < STUDY_DAYS_ORDER.length) {
        const day = STUDY_DAYS_ORDER[i];
        if (prev.some((c) => c.assignedDay === day)) {
          chain.push(day);
          i++;
        } else {
          break;
        }
      }

      const shiftMap = new Map<StudyDay, StudyDay>();
      chain.forEach((day) => {
        const nextIdx = STUDY_DAYS_ORDER.indexOf(day) + 1;
        if (nextIdx < STUDY_DAYS_ORDER.length) {
          shiftMap.set(day, STUDY_DAYS_ORDER[nextIdx]);
        } else if (openDays[0]) {
          shiftMap.set(day, openDays[0]);
        }
      });

      const newTarget = shiftMap.get(missedDay) || missedDay;
      const log: ScheduleChangeLog = {
        id: `log-${Date.now()}`,
        timestamp: timeLabel,
        missedDay,
        subjectName: missedCourse.name,
        previousDay: missedDay,
        newDay: newTarget,
        mode: "cascade",
        summary: `Missed ${missedDay}: Cascaded ${missedCourse.name} → ${newTarget} (+1 day shift).`,
      };
      setScheduleLogs((l) => [log, ...l]);

      return prev.map((c) => {
        const nextDay = shiftMap.get(c.assignedDay);
        if (!nextDay) return c;
        const isTarget = c.id === missedCourse.id;
        return {
          ...c,
          assignedDay: nextDay,
          missedCount: isTarget ? c.missedCount + 1 : c.missedCount,
          priority: isTarget ? "High" : c.priority,
        };
      });
    });
  };

  const handleRestoreOriginalSchedule = () => {
    setCourses((prev) =>
      prev.map((c) => ({
        ...c,
        assignedDay: c.originalDay,
        missedCount: 0,
      }))
    );
    setScheduleLogs([]);
  };

  const handleBoostMastery = (subjectId: string, delta: number) => {
    setCourses((prev) =>
      prev.map((c) =>
        c.id === subjectId ? { ...c, masteryScore: Math.min(100, c.masteryScore + delta) } : c
      )
    );
  };

  const handleAppendQuizQuestions = (subjectId: string, newQuestions: QuizQuestion[]) => {
    setCourses((prev) =>
      prev.map((c) =>
        c.id === subjectId ? { ...c, quizQuestions: [...c.quizQuestions, ...newQuestions] } : c
      )
    );
  };

  const handleLogStudyHour = (subjectId: string, deltaHours: number) => {
    setCourses((prev) =>
      prev.map((c) =>
        c.id === subjectId
          ? {
              ...c,
              completedHours: +(c.completedHours + deltaHours).toFixed(1),
              masteryScore: Math.min(100, c.masteryScore + 2),
            }
          : c
      )
    );
  };

  const t = getT(lang);

  const isLanding = !student.isAuthenticated;
  const isSetup = student.isAuthenticated && (!student.hasCompletedSetup || courses.length === 0);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Top Header: Brand, Language, Theme, & User Status */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800 px-3 sm:px-6 py-2.5 sm:py-3">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-3 sm:gap-6">
          {/* Brand Wordmark & Hamburger Menu for mobile */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {student.isAuthenticated && !isSetup && (
              <button
                type="button"
                onClick={() => setIsMobileDrawerOpen(true)}
                className="md:hidden p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                title="Open Navigation Menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}

            <div className="w-7 h-7 rounded-lg bg-slate-900 dark:bg-white flex items-center justify-center text-white dark:text-slate-900 font-bold">
              <GraduationCap className="w-4 h-4" />
            </div>
            <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              {t.appName}
            </span>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Global "Import Study Material" Button */}
            {student.isAuthenticated && (
              <button
                type="button"
                onClick={() => handleOpenImportModal()}
                className="inline-flex items-center gap-1.5 py-1.5 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg text-xs font-medium transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-slate-500" />
                <span className="hidden sm:inline">Import Material</span>
                <span className="sm:hidden">Import</span>
              </button>
            )}

            {/* Language Selector */}
            <div className="flex items-center gap-0.5 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
              <Globe className="w-3.5 h-3.5 text-slate-400 ml-1 hidden lg:inline" />
              <button
                type="button"
                onClick={() => handleLanguageChange("en")}
                className={`px-2 py-0.5 font-medium rounded-md transition-colors cursor-pointer text-xs ${
                  lang === "en"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => handleLanguageChange("hi")}
                className={`px-2 py-0.5 font-medium rounded-md transition-colors cursor-pointer text-xs ${
                  lang === "hi"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                हिन्दी
              </button>
              <button
                type="button"
                onClick={() => handleLanguageChange("te")}
                className={`px-2 py-0.5 font-medium rounded-md transition-colors cursor-pointer text-xs ${
                  lang === "te"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                తెలుగు
              </button>
            </div>

            {/* Theme Selector */}
            <div className="flex items-center gap-0.5 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
              <button
                type="button"
                title="Light Theme"
                onClick={() => handleThemeChange("light")}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  themeMode === "light"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title="Dark Theme"
                onClick={() => handleThemeChange("dark")}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  themeMode === "dark"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title="System Default Theme"
                onClick={() => handleThemeChange("system")}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  themeMode === "system"
                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* User Profile / Logout */}
            {student.isAuthenticated && (
              <div className="flex items-center gap-1.5 pl-2 border-l border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() =>
                    setStudent((prev) => ({
                      ...prev,
                      hasCompletedSetup: !prev.hasCompletedSetup,
                    }))
                  }
                  className="hidden sm:inline-flex items-center gap-1 py-1 px-2.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>{student.hasCompletedSetup ? "Manage Courses" : "Dashboard"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  title={t.logout}
                  className="p-1.5 text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Experience Body */}
      {isLanding ? (
        <MyStudyLifeLanding lang={lang} onSuccess={handleAuthSuccess} />
      ) : isSetup ? (
        <main className="flex-1 pb-10">
          <Page2Setup
            lang={lang}
            student={student}
            courses={courses}
            onAddCourse={handleAddCourse}
            onRemoveCourse={handleRemoveCourse}
            onLoadSampleCourses={handleLoadSampleCourses}
            onFinishSetup={handleFinishSetup}
          />
        </main>
      ) : (
        <div className="flex-1 flex overflow-hidden relative">
          {/* Authentic Left Sidebar with Mobile Drawer support */}
          <MyStudyLifeSidebar
            lang={lang}
            student={student}
            courses={courses}
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            onLogout={handleLogout}
            onOpenSetup={() =>
              setStudent((prev) => ({ ...prev, hasCompletedSetup: false }))
            }
            onOpenImportModal={() => handleOpenImportModal()}
            isMobileOpen={isMobileDrawerOpen}
            onCloseMobile={() => setIsMobileDrawerOpen(false)}
          />

          {/* Central Workspace Hub with mobile padding */}
          <main className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 sm:py-6 pb-24 md:pb-6">
            {activeTab === "dashboard" && (
              <MyStudyLifeDashboard
                lang={lang}
                courses={courses}
                onNavigateTab={setActiveTab}
                onSelectSubject={setSelectedSubjectId}
              />
            )}

            {/* Schedule & Timetable view with Calendar view */}
            {activeTab === "schedule" && (
              <ScheduleTimetable
                lang={lang}
                student={student}
                courses={courses}
                selectedSubjectId={selectedSubjectId}
                scheduleLogs={scheduleLogs}
                onSelectSubject={setSelectedSubjectId}
                onSwapOrMoveSubjectDay={handleSwapOrMoveSubjectDay}
                onTriggerMissedDay={handleTriggerMissedDay}
                onRestoreOriginalSchedule={handleRestoreOriginalSchedule}
                onOpenManageCourses={() =>
                  setStudent((prev) => ({ ...prev, hasCompletedSetup: false }))
                }
              />
            )}

            {/* Focus Timer with imported materials display and study hours count */}
            {activeTab === "pomodoro" && (
              <PomodoroTimer
                lang={lang}
                courses={courses}
                materials={materials}
                selectedSubjectId={selectedSubjectId}
                onSelectSubject={setSelectedSubjectId}
                onLogStudyHour={handleLogStudyHour}
                onOpenImportModal={(subjId) => handleOpenImportModal(subjId)}
              />
            )}

            {activeTab === "analytics" && (
              <AnalyticsTableAndGraphs
                lang={lang}
                courses={courses}
                onSelectSubject={setSelectedSubjectId}
                onTriggerMissedDay={handleTriggerMissedDay}
                onStartQuizForSubject={(id) => {
                  setSelectedSubjectId(id);
                  setActiveTab("quiz");
                }}
                onLogStudyHour={handleLogStudyHour}
              />
            )}

            {activeTab === "quiz" && (
              <StudyQuizGame
                lang={lang}
                courses={courses}
                initialSubjectId={selectedSubjectId}
                onBoostMastery={handleBoostMastery}
                onAppendQuizQuestions={handleAppendQuizQuestions}
              />
            )}
          </main>

          {/* Mobile Bottom Navigation Bar (1-tap access on mobile) */}
          <MyStudyLifeMobileNav
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            onOpenMobileMenu={() => setIsMobileDrawerOpen(true)}
          />
        </div>
      )}

      {/* Global Import Study Material Modal */}
      <ImportStudyMaterialModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        courses={courses}
        defaultSubjectId={importTargetSubjectId}
        onImportMaterial={handleImportMaterial}
      />

      {/* Minimal Footer */}
      <footer className="hidden sm:block bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-6 py-3 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <span>{t.appName}</span> · <span>{t.tagline}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-mono">Theme: {themeMode}</span>
            <span className="font-mono">Lang: {lang.toUpperCase()}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
