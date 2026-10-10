import React, { useMemo, useState } from "react";
import {
  Calendar,
  CalendarDays,
  CalendarOff,
  ChevronLeft,
  ChevronRight,
  Clock,
  LayoutGrid,
  RotateCcw,
  X,
} from "lucide-react";
import { STUDY_DAYS_META } from "../data/initialStudyData";
import {
  Language,
  ScheduleChangeLog,
  StudentUser,
  StudyDay,
  SubjectCourse,
} from "../types/study";
import { getT, translateDay } from "../utils/i18n";

interface ScheduleTimetableProps {
  lang: Language;
  student: StudentUser;
  courses: SubjectCourse[];
  selectedSubjectId: string;
  scheduleLogs: ScheduleChangeLog[];
  onSelectSubject: (id: string) => void;
  onSwapOrMoveSubjectDay: (subjectId: string, targetDay: StudyDay) => void;
  onTriggerMissedDay: (day: StudyDay, mode: "cascade" | "buffer") => void;
  onRestoreOriginalSchedule: () => void;
  onOpenManageCourses: () => void;
}

export const ScheduleTimetable: React.FC<ScheduleTimetableProps> = ({
  lang,
  courses,
  selectedSubjectId,
  scheduleLogs,
  onSelectSubject,
  onSwapOrMoveSubjectDay,
  onTriggerMissedDay,
  onRestoreOriginalSchedule,
  onOpenManageCourses,
}) => {
  const t = getT(lang);

  // View mode switcher: "timetable" (7-day week) vs "calendar" (monthly grid)
  const [viewMode, setViewMode] = useState<"timetable" | "calendar">("timetable");
  const [draggedSubjectId, setDraggedSubjectId] = useState<string | null>(null);
  const [dragOverDay, setDragOverDay] = useState<StudyDay | null>(null);

  // Month Calendar Navigation State
  const [currentDate, setCurrentDate] = useState(() => new Date(2026, 9, 12));
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string>("2026-10-12");

  // Missed Day Modal
  const [showMissedModal, setShowMissedModal] = useState(false);
  const [missedDayTarget, setMissedDayTarget] = useState<StudyDay>("Monday");
  const [rescheduleMode, setRescheduleMode] = useState<"cascade" | "buffer">("cascade");

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthName = currentDate.toLocaleString("default", { month: "long" });

  const calendarDays = useMemo(() => {
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const days: Array<{
      dateIso: string;
      dayNumber: number;
      isCurrentMonth: boolean;
      dayName: StudyDay;
      isToday: boolean;
    }> = [];

    const studyDayNames: StudyDay[] = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];

    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const dayNum = daysInPrevMonth - i;
      const prevDate = new Date(year, month - 1, dayNum);
      const iso = prevDate.toISOString().split("T")[0];
      days.push({
        dateIso: iso,
        dayNumber: dayNum,
        isCurrentMonth: false,
        dayName: studyDayNames[prevDate.getDay()],
        isToday: false,
      });
    }

    for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
      const date = new Date(year, month, dayNum);
      const iso = date.toISOString().split("T")[0];
      days.push({
        dateIso: iso,
        dayNumber: dayNum,
        isCurrentMonth: true,
        dayName: studyDayNames[date.getDay()],
        isToday: iso === "2026-10-12",
      });
    }

    const remaining = (7 - (days.length % 7)) % 7;
    for (let i = 1; i <= remaining; i++) {
      const nextDate = new Date(year, month + 1, i);
      const iso = nextDate.toISOString().split("T")[0];
      days.push({
        dateIso: iso,
        dayNumber: i,
        isCurrentMonth: false,
        dayName: studyDayNames[nextDate.getDay()],
        isToday: false,
      });
    }

    return days;
  }, [year, month]);

  const handlePrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const handleJumpToday = () => {
    setCurrentDate(new Date(2026, 9, 12));
    setSelectedCalendarDate("2026-10-12");
  };

  if (courses.length === 0) {
    return (
      <div className="max-w-md mx-auto py-16 text-center">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8">
          <Calendar className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">
            No Subjects Scheduled
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
            Add subjects to set up your weekly study routine.
          </p>
          <button
            type="button"
            onClick={onOpenManageCourses}
            className="py-2 px-4 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-900 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
          >
            Manage Subjects
          </button>
        </div>
      </div>
    );
  }

  const selectedDateCell = calendarDays.find((d) => d.dateIso === selectedCalendarDate);
  const selectedDateCourse = selectedDateCell
    ? courses.find((c) => c.assignedDay === selectedDateCell.dayName)
    : null;
  const examOnSelectedDate = courses.find((c) => c.dueDate === selectedCalendarDate);

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Clean, Plain Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Schedule
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {viewMode === "timetable"
              ? "Weekly plan with dedicated subject slots per day"
              : "Monthly calendar view with exam deadlines"}
          </p>
        </div>

        {/* View Switcher & Action */}
        <div className="flex items-center gap-2">
          <div className="p-1 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center text-xs">
            <button
              type="button"
              onClick={() => setViewMode("timetable")}
              className={`py-1.5 px-3 rounded-md font-medium transition-colors flex items-center gap-1.5 cursor-pointer ${
                viewMode === "timetable"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Week</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode("calendar")}
              className={`py-1.5 px-3 rounded-md font-medium transition-colors flex items-center gap-1.5 cursor-pointer ${
                viewMode === "calendar"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Calendar</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowMissedModal(true)}
            className="py-1.5 px-3 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <CalendarOff className="w-3.5 h-3.5 text-slate-400" />
            <span>Missed Day</span>
          </button>
        </div>
      </div>

      {/* Reschedule notification banner if any */}
      {scheduleLogs.length > 0 && (
        <div className="py-2.5 px-3.5 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-between text-xs text-slate-700 dark:text-slate-300">
          <span>{scheduleLogs[0]?.summary}</span>
          <button
            type="button"
            onClick={onRestoreOriginalSchedule}
            className="font-medium text-slate-900 dark:text-white hover:underline flex items-center gap-1 cursor-pointer ml-3 shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      )}

      {/* VIEW 1: CLEAN WEEK TIMETABLE */}
      {viewMode === "timetable" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {STUDY_DAYS_META.map((dayMeta) => {
            const course = courses.find((c) => c.assignedDay === dayMeta.day);
            const isSelected = Boolean(course && course.id === selectedSubjectId);
            const isOver = dragOverDay === dayMeta.day;

            return (
              <div
                key={dayMeta.day}
                draggable={Boolean(course)}
                onDragStart={() => {
                  if (course) setDraggedSubjectId(course.id);
                }}
                onDragEnd={() => {
                  setDraggedSubjectId(null);
                  setDragOverDay(null);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverDay(dayMeta.day);
                }}
                onDragLeave={() => {
                  if (dragOverDay === dayMeta.day) setDragOverDay(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (draggedSubjectId) {
                    onSwapOrMoveSubjectDay(draggedSubjectId, dayMeta.day);
                  }
                  setDraggedSubjectId(null);
                  setDragOverDay(null);
                }}
                onClick={() => {
                  if (course) onSelectSubject(course.id);
                }}
                className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between min-h-[140px] cursor-pointer ${
                  isOver
                    ? "border-slate-900 dark:border-white bg-slate-100 dark:bg-slate-800"
                    : isSelected
                    ? "border-slate-900 dark:border-slate-100 bg-white dark:bg-slate-900 shadow-sm ring-1 ring-slate-900 dark:ring-slate-100"
                    : course
                    ? "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700"
                    : "border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30"
                }`}
              >
                <div>
                  {/* Day header */}
                  <div className="flex items-center justify-between text-xs pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {translateDay(dayMeta.day, lang).slice(0, 3)}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {dayMeta.dateFormatted}
                    </span>
                  </div>

                  {course ? (
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                        {course.name}
                      </h3>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-2 space-y-1">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{course.targetHours}h study target</span>
                        </div>
                        {course.dueDate && (
                          <div className="text-[11px] text-slate-400">
                            Due: {course.dueDate}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="py-6 text-center text-xs text-slate-400">
                      Free day
                    </div>
                  )}
                </div>

                {course && (
                  <div className="pt-2 mt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                    <span>{course.completedHours}h logged</span>
                    <span
                      className={
                        course.priority === "High"
                          ? "text-red-600 dark:text-red-400 font-medium"
                          : course.priority === "Medium"
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-slate-400"
                      }
                    >
                      {course.priority}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 2: CLEAN MONTH CALENDAR */}
      {viewMode === "calendar" && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
          {/* Month Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {monthName} {year}
            </h2>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleJumpToday}
                className="py-1 px-2.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md cursor-pointer transition-colors"
              >
                Today
              </button>
              <div className="flex items-center border border-slate-200 dark:border-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 cursor-pointer"
                  title="Previous Month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 cursor-pointer"
                  title="Next Month"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Days of week */}
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-400">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day} className="py-1">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((cell) => {
              const assignedCourse = courses.find((c) => c.assignedDay === cell.dayName);
              const isExamDay = courses.some((c) => c.dueDate === cell.dateIso);
              const isSelected = selectedCalendarDate === cell.dateIso;

              return (
                <div
                  key={cell.dateIso}
                  onClick={() => setSelectedCalendarDate(cell.dateIso)}
                  className={`min-h-[70px] sm:min-h-[85px] p-2 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? "border-slate-900 dark:border-white bg-slate-50 dark:bg-slate-800/80"
                      : cell.isCurrentMonth
                      ? "border-slate-100 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      : "border-transparent opacity-30"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`font-mono ${
                        cell.isToday
                          ? "font-bold text-slate-900 dark:text-white underline"
                          : "text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {cell.dayNumber}
                    </span>
                    {isExamDay && (
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500" title="Exam due date" />
                    )}
                  </div>

                  {assignedCourse && cell.isCurrentMonth && (
                    <div className="text-[11px] font-medium text-slate-800 dark:text-slate-200 truncate leading-tight">
                      {assignedCourse.name}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Clean detail strip for selected date */}
          {selectedDateCell && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
              <div>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {selectedDateCell.dayName}, {selectedDateCell.dateIso}:
                </span>{" "}
                {selectedDateCourse ? (
                  <span>
                    Focus on <strong>{selectedDateCourse.name}</strong> ({selectedDateCourse.targetHours}h block)
                  </span>
                ) : (
                  <span>No subject scheduled for this day</span>
                )}
              </div>
              {examOnSelectedDate && (
                <span className="text-red-600 dark:text-red-400 font-medium">
                  Exam deadline: {examOnSelectedDate.name}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Missed Day Modal */}
      {showMissedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Reschedule Missed Day
              </h3>
              <button
                type="button"
                onClick={() => setShowMissedModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select which day you missed to automatically reassign that subject to an open buffer slot.
            </p>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Missed Day
              </label>
              <select
                value={missedDayTarget}
                onChange={(e) => setMissedDayTarget(e.target.value as StudyDay)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.assignedDay}>
                    {c.assignedDay} — {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowMissedModal(false)}
                className="py-1.5 px-3 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onTriggerMissedDay(missedDayTarget, rescheduleMode);
                  setShowMissedModal(false);
                }}
                className="py-1.5 px-4 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-900 text-white rounded-lg text-xs font-medium cursor-pointer"
              >
                Reschedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
