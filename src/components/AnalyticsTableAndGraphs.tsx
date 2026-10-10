import React, { useMemo, useState } from "react";
import { ArrowUpDown, CalendarOff, Play, Search } from "lucide-react";
import { STUDY_DAYS_META } from "../data/initialStudyData";
import { Language, PriorityLevel, StudyDay, SubjectCourse } from "../types/study";
import { getDaysUntilDue } from "../utils/calendarExport";
import { getT, translateDay } from "../utils/i18n";

interface AnalyticsTableAndGraphsProps {
  lang: Language;
  courses: SubjectCourse[];
  onSelectSubject: (subjectId: string) => void;
  onTriggerMissedDay: (day: StudyDay, mode: "cascade" | "buffer") => void;
  onStartQuizForSubject: (subjectId: string) => void;
  onLogStudyHour: (subjectId: string, deltaHours: number) => void;
}

type SortField = "day" | "dueDate" | "hours" | "mastery" | "priority";

export const AnalyticsTableAndGraphs: React.FC<AnalyticsTableAndGraphsProps> = ({
  lang,
  courses,
  onSelectSubject,
  onTriggerMissedDay,
  onStartQuizForSubject,
  onLogStudyHour,
}) => {
  const t = getT(lang);
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<"ALL" | PriorityLevel>("ALL");
  const [sortField, setSortField] = useState<SortField>("day");
  const [sortAsc, setSortAsc] = useState(true);

  const priorityWeight: Record<PriorityLevel, number> = {
    High: 3,
    Medium: 2,
    Low: 1,
  };

  const dayIndexMap: Record<StudyDay, number> = {
    Monday: 0,
    Tuesday: 1,
    Wednesday: 2,
    Thursday: 3,
    Friday: 4,
    Saturday: 5,
    Sunday: 6,
  };

  const filteredAndSortedCourses = useMemo(() => {
    return courses
      .filter((c) => {
        if (priorityFilter !== "ALL" && c.priority !== priorityFilter) return false;
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.code.toLowerCase().includes(q) ||
          c.assignedDay.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortField === "day") {
          cmp = dayIndexMap[a.assignedDay] - dayIndexMap[b.assignedDay];
        } else if (sortField === "dueDate") {
          cmp = a.dueDate.localeCompare(b.dueDate);
        } else if (sortField === "hours") {
          cmp = a.targetHours - b.targetHours;
        } else if (sortField === "mastery") {
          cmp = a.masteryScore - b.masteryScore;
        } else if (sortField === "priority") {
          cmp = priorityWeight[b.priority] - priorityWeight[a.priority];
        }
        return sortAsc ? cmp : -cmp;
      });
  }, [courses, priorityFilter, searchQuery, sortField, sortAsc]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const totalTargetHours = courses.reduce((acc, c) => acc + c.targetHours, 0);
  const totalCompletedHours = courses.reduce((acc, c) => acc + c.completedHours, 0);
  const avgMastery =
    courses.length > 0
      ? Math.round(courses.reduce((acc, c) => acc + c.masteryScore, 0) / courses.length)
      : 0;

  return (
    <div className="space-y-8">
      {/* KPI Metric Strip */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
          <div className="pt-2 sm:pt-0 sm:px-4 first:pl-0">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
              Active Subjects
            </p>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {courses.length} <span className="text-xs font-normal text-slate-400">/ 7 Days</span>
            </div>
          </div>

          <div className="pt-2 sm:pt-0 sm:px-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
              Study Hours
            </p>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {totalCompletedHours.toFixed(1)}h{" "}
              <span className="text-xs font-normal text-slate-400">
                / {totalTargetHours.toFixed(1)}h
              </span>
            </div>
          </div>

          <div className="pt-2 sm:pt-0 sm:px-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
              Focus Schedule
            </p>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {courses.length} <span className="text-xs font-normal text-slate-400">Dedicated Days</span>
            </div>
          </div>

          <div className="pt-2 sm:pt-0 sm:px-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
              {t.masteryScore}
            </p>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {avgMastery}%
            </div>
          </div>
        </div>
      </div>

      {/* Tabular View */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {t.tableTitle}
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(["ALL", "High", "Medium", "Low"] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setPriorityFilter(lvl)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    priorityFilter === lvl
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {lvl === "ALL" ? t.allPriorities : (t as Record<string, string>)[lvl] || lvl}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-3 font-medium">
                  <button
                    type="button"
                    onClick={() => handleSort("day")}
                    className="flex items-center gap-1 cursor-pointer hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Day</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-3 font-medium">Subject</th>
                <th className="py-2.5 px-3 font-medium">
                  <button
                    type="button"
                    onClick={() => handleSort("priority")}
                    className="flex items-center gap-1 cursor-pointer hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Priority</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-3 font-medium text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("hours")}
                    className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Hours</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-3 font-medium text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("mastery")}
                    className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Mastery</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-3 font-medium text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("dueDate")}
                    className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Due Date</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-3 font-medium">Status</th>
                <th className="py-2.5 px-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
              {filteredAndSortedCourses.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    No subjects to display.
                  </td>
                </tr>
              ) : (
                filteredAndSortedCourses.map((course) => {
                  const daysLeft = getDaysUntilDue(course.dueDate);

                  return (
                    <tr
                      key={course.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-3 font-mono font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                        {translateDay(course.assignedDay, lang)}
                      </td>
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => onSelectSubject(course.id)}
                          className="font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 text-left cursor-pointer"
                        >
                          {course.name}
                        </button>
                      </td>
                      <td className="py-3 px-3 font-mono whitespace-nowrap">
                        <span
                          className={
                            course.priority === "High"
                              ? "text-red-500 font-semibold"
                              : course.priority === "Medium"
                              ? "text-amber-500 font-semibold"
                              : "text-emerald-500 font-semibold"
                          }
                        >
                          {course.priority}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums text-right whitespace-nowrap">
                        <span className="text-slate-900 dark:text-white font-medium">
                          {course.completedHours.toFixed(1)}
                        </span>
                        <span className="text-slate-400"> / {course.targetHours.toFixed(1)}h</span>
                        <button
                          type="button"
                          onClick={() => onLogStudyHour(course.id, 0.5)}
                          title="Log +0.5h"
                          className="ml-1.5 px-1.5 py-0.5 text-[10px] bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded cursor-pointer"
                        >
                          +0.5h
                        </button>
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums text-right font-bold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">
                        {course.masteryScore}%
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums text-right text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {course.dueDate}{" "}
                        <span className="text-[10px] text-slate-400">({daysLeft}d)</span>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] whitespace-nowrap">
                        {course.missedCount > 0 ? (
                          <span className="text-amber-600 dark:text-amber-400">
                            ▲ {t.rescheduled}
                          </span>
                        ) : (
                          <span className="text-emerald-600 dark:text-emerald-400">
                            ● {t.onSchedule}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onTriggerMissedDay(course.assignedDay, "cascade")}
                            title="Simulate missed study day"
                            className="px-2 py-1 text-[11px] bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 rounded transition-colors inline-flex items-center gap-1 cursor-pointer"
                          >
                            <CalendarOff className="w-3 h-3" />
                            <span>Missed</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onStartQuizForSubject(course.id)}
                            className="px-2 py-1 text-[11px] bg-indigo-600 hover:bg-indigo-700 text-white rounded transition-colors inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Play className="w-3 h-3" />
                            <span>Quiz</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Visual Graphs for Better Understanding */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Graph 1: 7-Day Single-Subject SVG Bar Chart */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {t.graph1Title}
              </h3>
              <div className="flex items-center gap-3 text-xs font-mono text-slate-500">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 bg-slate-200 dark:bg-slate-700 rounded-xs" />
                  Target
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 bg-indigo-600 rounded-xs" />
                  Done
                </span>
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg viewBox="0 0 640 240" className="w-full h-auto min-w-[500px]" role="img">
                {[0, 1, 2, 3, 4, 5].map((hr) => {
                  const y = 190 - (hr / 5) * 150;
                  return (
                    <g key={hr}>
                      <line
                        x1={48}
                        y1={y}
                        x2={620}
                        y2={y}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-800"
                        strokeDasharray={hr === 0 ? undefined : "3 3"}
                        strokeWidth={1}
                      />
                      <text
                        x={38}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-slate-400 text-[10px] font-mono"
                      >
                        {hr}h
                      </text>
                    </g>
                  );
                })}

                {STUDY_DAYS_META.map((dayMeta, idx) => {
                  const course = courses.find((c) => c.assignedDay === dayMeta.day);
                  const colX = 65 + idx * 78;
                  const maxScale = 5;
                  const targetH = course ? Math.min(150, (course.targetHours / maxScale) * 150) : 0;
                  const completedH = course
                    ? Math.min(150, (course.completedHours / maxScale) * 150)
                    : 0;

                  return (
                    <g
                      key={dayMeta.day}
                      className="cursor-pointer"
                      onClick={() => course && onSelectSubject(course.id)}
                    >
                      {course ? (
                        <>
                          <rect
                            x={colX}
                            y={190 - targetH}
                            width={22}
                            height={targetH}
                            rx={3}
                            className="fill-slate-300 dark:fill-slate-700"
                          />
                          <rect
                            x={colX + 24}
                            y={190 - completedH}
                            width={22}
                            height={completedH}
                            rx={3}
                            className="fill-indigo-600 dark:fill-indigo-500"
                          />
                          <text
                            x={colX + 11}
                            y={190 - targetH - 6}
                            textAnchor="middle"
                            className="fill-slate-500 text-[9px] font-mono"
                          >
                            {course.targetHours.toFixed(1)}
                          </text>
                          <text
                            x={colX + 35}
                            y={190 - completedH - 6}
                            textAnchor="middle"
                            className="fill-slate-900 dark:fill-white font-semibold text-[9px] font-mono"
                          >
                            {course.completedHours.toFixed(1)}
                          </text>
                        </>
                      ) : (
                        <rect
                          x={colX + 6}
                          y={182}
                          width={34}
                          height={8}
                          rx={2}
                          className="fill-slate-100 dark:fill-slate-800"
                        />
                      )}

                      <text
                        x={colX + 23}
                        y={210}
                        textAnchor="middle"
                        className="fill-slate-900 dark:fill-white font-semibold text-[11px] font-mono"
                      >
                        {dayMeta.shortName}
                      </text>
                      <text
                        x={colX + 23}
                        y={226}
                        textAnchor="middle"
                        className={`text-[10px] font-mono ${
                          course
                            ? "fill-indigo-600 dark:fill-indigo-400 font-bold"
                            : "fill-slate-400"
                        }`}
                      >
                        {course ? course.code : "OPEN"}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 flex justify-between">
            <span>Single-day subject allocation graph</span>
            <span className="font-mono">Oct 12 – Oct 18</span>
          </div>
        </div>

        {/* Graph 2: Subject Readiness Matrix */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {t.graph2Title}
              </h3>
            </div>

            <div className="space-y-4">
              {courses.map((course) => {
                const doneCount = course.tasks.filter((t) => t.status === "Completed").length;
                const taskPct =
                  course.tasks.length > 0
                    ? Math.round((doneCount / course.tasks.length) * 100)
                    : 0;

                return (
                  <div
                    key={course.id}
                    onClick={() => onSelectSubject(course.id)}
                    className="p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl cursor-pointer hover:border-indigo-400 transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {course.code}: {course.name}
                      </span>
                      <span className="font-mono tabular-nums text-slate-500">
                        {translateDay(course.assignedDay, lang).slice(0, 3)}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <div>
                        <div className="flex justify-between text-[11px] font-mono text-slate-500 mb-0.5">
                          <span>{t.masteryScore}</span>
                          <span className="font-bold text-indigo-600 dark:text-indigo-400">
                            {course.masteryScore}%
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-600 rounded-full transition-all"
                            style={{ width: `${course.masteryScore}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] font-mono text-slate-500 mb-0.5">
                          <span>Tasks Complete</span>
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">
                            {taskPct}%
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-600 rounded-full transition-all"
                            style={{ width: `${taskPct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 flex justify-between">
            <span>Play quiz or complete tasks to advance</span>
            <span className="font-mono">Target: ≥80%</span>
          </div>
        </div>
      </div>
    </div>
  );
};
