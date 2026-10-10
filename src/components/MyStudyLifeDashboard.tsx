import React from "react";
import {
  Calendar,
  Clock,
  Play,
  Timer,
  CheckCircle2,
} from "lucide-react";
import { Language, NavTab, StudyDay, SubjectCourse } from "../types/study";
import { getT, translateDay } from "../utils/i18n";
import { STUDY_DAYS_META } from "../data/initialStudyData";

interface MyStudyLifeDashboardProps {
  lang: Language;
  courses: SubjectCourse[];
  onNavigateTab: (tab: NavTab) => void;
  onSelectSubject: (id: string) => void;
}

export const MyStudyLifeDashboard: React.FC<MyStudyLifeDashboardProps> = ({
  lang,
  courses,
  onNavigateTab,
  onSelectSubject,
}) => {
  const t = getT(lang);

  const daysMap: StudyDay[] = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const todayDayName = daysMap[new Date().getDay()] || "Monday";

  const todayCourse = courses.find((c) => c.assignedDay === todayDayName);

  const totalCompletedHours = +courses
    .reduce((acc, c) => acc + c.completedHours, 0)
    .toFixed(1);
  const totalTargetHours = +courses
    .reduce((acc, c) => acc + c.targetHours, 0)
    .toFixed(1);

  // Sorted upcoming exams
  const upcomingCourses = [...courses]
    .filter((c) => c.dueDate)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const nextExam = upcomingCourses[0];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Clean Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {translateDay(todayDayName, lang)} · Study overview
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateTab("schedule")}
            className="py-1.5 px-3 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium cursor-pointer transition-colors"
          >
            View Schedule
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab("pomodoro")}
            className="py-1.5 px-3.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-900 text-white rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
          >
            <Timer className="w-3.5 h-3.5" />
            <span>Focus Timer</span>
          </button>
        </div>
      </div>

      {/* Today's Focus Subject Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 space-y-4">
        <div className="text-xs font-medium text-slate-400 uppercase tracking-wide">
          Today&apos;s Focus · {translateDay(todayDayName, lang)}
        </div>

        {todayCourse ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-tight">
                {todayCourse.name}
              </h2>
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-2">
                <span>{todayCourse.targetHours}h planned</span>
                <span>·</span>
                <span>{todayCourse.completedHours}h completed</span>
                {todayCourse.dueDate && (
                  <>
                    <span>·</span>
                    <span>Exam: {todayCourse.dueDate}</span>
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onSelectSubject(todayCourse.id);
                onNavigateTab("pomodoro");
              }}
              className="py-2.5 px-5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-900 text-white rounded-lg text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors self-start sm:self-auto shrink-0 shadow-xs"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Start Studying</span>
            </button>
          </div>
        ) : (
          <div className="text-xs text-slate-500 dark:text-slate-400 py-3">
            No subject scheduled for today. Enjoy your break or pick a subject to study.
          </div>
        )}
      </div>

      {/* Simple 3-Metric Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400 mb-1">Study Hours</div>
          <div className="text-xl font-bold font-mono text-slate-900 dark:text-white">
            {totalCompletedHours}h <span className="text-xs text-slate-400 font-normal">/ {totalTargetHours}h</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400 mb-1">Active Subjects</div>
          <div className="text-xl font-bold font-mono text-slate-900 dark:text-white">
            {courses.length} <span className="text-xs text-slate-400 font-normal">enrolled</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400 mb-1">Next Exam</div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
            {nextExam ? `${nextExam.name} (${nextExam.dueDate})` : "None scheduled"}
          </div>
        </div>
      </div>

      {/* Week Overview Strip */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-900 dark:text-white">
            This Week&apos;s Plan
          </span>
          <button
            type="button"
            onClick={() => onNavigateTab("schedule")}
            className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            Full Schedule →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
          {STUDY_DAYS_META.map((meta) => {
            const course = courses.find((c) => c.assignedDay === meta.day);
            const isToday = meta.day === todayDayName;

            return (
              <div
                key={meta.day}
                onClick={() => {
                  if (course) onSelectSubject(course.id);
                  onNavigateTab("schedule");
                }}
                className={`p-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                  isToday
                    ? "border-slate-900 dark:border-white bg-slate-50 dark:bg-slate-800/80 font-medium"
                    : "border-slate-100 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                }`}
              >
                <div className="text-[11px] text-slate-400">
                  {meta.day.slice(0, 3)}
                </div>
                <div className="font-medium text-slate-900 dark:text-white truncate mt-1">
                  {course ? course.name : "Free"}
                </div>
                {course && (
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    {course.targetHours}h
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
