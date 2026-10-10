import React, { useState } from "react";
import { ArrowRight, CheckCircle2, FileClock, Plus, Sparkles, Trash2 } from "lucide-react";
import { SAMPLE_COURSES, STUDY_DAYS_META, STUDY_DAYS_ORDER } from "../data/initialStudyData";
import {
  Language,
  PriorityLevel,
  StudentUser,
  StudyDay,
  SubjectCourse,
} from "../types/study";
import { getT, translateDay } from "../utils/i18n";

interface Page2SetupProps {
  lang: Language;
  student: StudentUser;
  courses: SubjectCourse[];
  onAddCourse: (
    course: Omit<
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
  ) => void;
  onRemoveCourse: (courseId: string) => void;
  onLoadSampleCourses: () => void;
  onFinishSetup: () => void;
}

export const Page2Setup: React.FC<Page2SetupProps> = ({
  lang,
  courses,
  onAddCourse,
  onRemoveCourse,
  onLoadSampleCourses,
  onFinishSetup,
}) => {
  const t = getT(lang);

  const getNextOpenDay = (): StudyDay => {
    const occupied = new Set(courses.map((c) => c.assignedDay));
    const open = STUDY_DAYS_ORDER.find((d) => !occupied.has(d));
    return open || "Monday";
  };

  const [courseName, setCourseName] = useState("");
  const [instructor, setInstructor] = useState("");
  const [assignedDay, setAssignedDay] = useState<StudyDay>(getNextOpenDay());
  const [dueDate, setDueDate] = useState("2026-10-21");
  const [targetHours, setTargetHours] = useState("3.5");
  const [priority, setPriority] = useState<PriorityLevel>("High");

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseName.trim()) return;

    const trimmedName = courseName.trim();

    onAddCourse({
      name: trimmedName,
      code: trimmedName, // Set code to subject name so no random CRS codes ever exist
      instructor: instructor.trim() || undefined,
      assignedDay,
      dueDate: dueDate || "2026-10-21",
      targetHours: Math.max(1, Math.min(10, parseFloat(targetHours) || 3.5)),
      priority,
    });

    setCourseName("");
    setInstructor("");
    setAssignedDay(getNextOpenDay());
  };

  return (
    <div className="max-w-[1100px] mx-auto px-6 py-10">
      {/* Header */}
      <div className="mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {t.setupTitle}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          {t.setupSubtitle}
        </p>
      </div>

      {/* Option B Banner */}
      <div className="mb-8 p-4 bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/80 rounded-xl flex items-start gap-3">
        <FileClock className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
        <div className="text-xs md:text-sm text-indigo-950 dark:text-indigo-200 leading-relaxed">
          <strong>{t.optionBNotice}</strong>
          <div className="text-xs text-indigo-800 dark:text-indigo-300 mt-1">
            {t.singleDayRuleNote}
          </div>
        </div>
      </div>

      {/* 2-Column Layout: Course Input Form vs. User's Entered Courses */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form to Add a Course */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Plus className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>{t.addCourseTitle}</span>
          </h2>

          <form onSubmit={handleAddSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Subject Name
              </label>
              <input
                type="text"
                required
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                placeholder="e.g., Computer Systems & Architecture"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Instructor (Optional)
                </label>
                <input
                  type="text"
                  value={instructor}
                  onChange={(e) => setInstructor(e.target.value)}
                  placeholder="e.g. Dr. Vance"
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.priorityLabel}
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600"
                >
                  <option value="High">{t.High} (■)</option>
                  <option value="Medium">{t.Medium} (▲)</option>
                  <option value="Low">{t.Low} (●)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {t.dedicatedDayLabel}
              </label>
              <select
                value={assignedDay}
                onChange={(e) => setAssignedDay(e.target.value as StudyDay)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600"
              >
                {STUDY_DAYS_META.map((d) => {
                  const existing = courses.find((c) => c.assignedDay === d.day);
                  return (
                    <option key={d.day} value={d.day}>
                      {translateDay(d.day, lang)} ({d.dateFormatted}){" "}
                      {existing ? `[Swaps ${existing.name}]` : "[Open Slot]"}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.dueDateLabel}
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {t.targetHoursLabel}
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  max="10"
                  value={targetHours}
                  onChange={(e) => setTargetHours(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600"
                />
              </div>
            </div>


            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>{t.addCourseBtn}</span>
            </button>
          </form>
        </div>

        {/* Right Column: Only Subjects That User Has Entered */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {t.currentCoursesTitle} ({courses.length})
              </h2>
              {courses.length === 0 && (
                <button
                  type="button"
                  onClick={onLoadSampleCourses}
                  className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t.addSampleCoursesBtn}</span>
                </button>
              )}
            </div>

            {courses.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                <p className="mb-3">{t.noCoursesYet}</p>
                <button
                  type="button"
                  onClick={onLoadSampleCourses}
                  className="py-2 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  {t.addSampleCoursesBtn}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {courses.map((course) => (
                  <div
                    key={course.id}
                    className="p-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-between gap-4"
                  >
                    <div>
                      {/* Display ONLY subject name */}
                      <div className="font-extrabold text-slate-900 dark:text-white text-sm">
                        {course.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">
                        <span>{translateDay(course.assignedDay, lang)}</span>
                        <span className="mx-1.5">·</span>
                        <span>{course.targetHours}h study block</span>
                        <span className="mx-1.5">·</span>
                        <span>Due {course.dueDate}</span>
                        <span className="mx-1.5">·</span>
                        <span
                          className={
                            course.priority === "High"
                              ? "text-red-500 font-bold"
                              : course.priority === "Medium"
                              ? "text-amber-500 font-bold"
                              : "text-emerald-500 font-bold"
                          }
                        >
                          ● {course.priority} Priority
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveCourse(course.id)}
                      className="p-1.5 text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                      title="Remove course"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-8 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              {courses.length} subject{courses.length === 1 ? "" : "s"} scheduled
            </span>

            <button
              type="button"
              disabled={courses.length === 0}
              onClick={onFinishSetup}
              className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-semibold rounded-xl transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <span>{t.continueToPlannerBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
