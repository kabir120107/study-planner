import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  Clock,
  FileText,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Upload,
} from "lucide-react";
import { Language, StudyMaterial, SubjectCourse } from "../types/study";
import { getT } from "../utils/i18n";
import { StudyMaterialReaderModal } from "./StudyMaterialReaderModal";

interface PomodoroTimerProps {
  lang: Language;
  courses: SubjectCourse[];
  materials: StudyMaterial[];
  selectedSubjectId: string;
  onSelectSubject: (id: string) => void;
  onLogStudyHour: (subjectId: string, deltaHours: number) => void;
  onOpenImportModal: (subjectId?: string) => void;
}

export const PomodoroTimer: React.FC<PomodoroTimerProps> = ({
  courses,
  materials,
  selectedSubjectId,
  onSelectSubject,
  onLogStudyHour,
  onOpenImportModal,
}) => {
  // Timer state
  const [timerDurationMinutes, setTimerDurationMinutes] = useState<number>(25);
  const [mode, setMode] = useState<"work" | "break">("work");
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [readingMaterial, setReadingMaterial] = useState<StudyMaterial | null>(null);

  const activeCourse = useMemo(() => {
    return courses.find((c) => c.id === selectedSubjectId) || courses[0];
  }, [courses, selectedSubjectId]);

  // Materials for the active subject or general
  const subjectMaterials = useMemo(() => {
    if (!activeCourse) return materials;
    return materials.filter(
      (m) => m.subjectId === activeCourse.id || m.subjectId === "general"
    );
  }, [materials, activeCourse]);

  // Total study hours
  const totalHoursAll = useMemo(() => {
    return +courses.reduce((acc, c) => acc + c.completedHours, 0).toFixed(1);
  }, [courses]);

  const activeCourseHours = activeCourse ? +activeCourse.completedHours.toFixed(1) : 0;
  const activeCourseTarget = activeCourse ? activeCourse.targetHours : 3;

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsRunning(false);
      try {
        const audioCtx = new (window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.setValueAtTime(587.33, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
      } catch {
        // audio context unavailable
      }

      if (mode === "work") {
        setCompletedSessions((prev) => prev + 1);
        const loggedHours = +(timerDurationMinutes / 60).toFixed(2);
        if (activeCourse) {
          onLogStudyHour(activeCourse.id, loggedHours);
        }
        setMode("break");
        setTimeLeft(5 * 60);
      } else {
        setMode("work");
        setTimeLeft(timerDurationMinutes * 60);
      }
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft, mode, activeCourse, timerDurationMinutes, onLogStudyHour]);

  const toggleTimer = () => setIsRunning((prev) => !prev);

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(mode === "work" ? timerDurationMinutes * 60 : 5 * 60);
  };

  const switchMode = (newMode: "work" | "break") => {
    setIsRunning(false);
    setMode(newMode);
    setTimeLeft(newMode === "work" ? timerDurationMinutes * 60 : 5 * 60);
  };

  const selectDuration = (mins: number) => {
    setIsRunning(false);
    setTimerDurationMinutes(mins);
    if (mode === "work") {
      setTimeLeft(mins * 60);
    }
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  const totalSeconds = mode === "work" ? timerDurationMinutes * 60 : 5 * 60;
  const progressPercent = ((totalSeconds - timeLeft) / totalSeconds) * 100;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Clean Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Focus Timer
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Pomodoro sessions and study material review
          </p>
        </div>

        {/* Quick subject picker */}
        {courses.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">Subject:</span>
            <select
              value={activeCourse?.id || ""}
              onChange={(e) => onSelectSubject(e.target.value)}
              className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-900 dark:text-white"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Main Focus Area: Plain, distraction-free Timer card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 text-center space-y-6">
        {/* Mode Selector */}
        <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
          <button
            type="button"
            onClick={() => switchMode("work")}
            className={`py-1.5 px-4 rounded-md font-medium transition-colors cursor-pointer ${
              mode === "work"
                ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Focus
          </button>
          <button
            type="button"
            onClick={() => switchMode("break")}
            className={`py-1.5 px-4 rounded-md font-medium transition-colors cursor-pointer ${
              mode === "break"
                ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Break
          </button>
        </div>

        {/* Minimal Large Digits */}
        <div>
          <div className="text-6xl sm:text-7xl font-light tracking-tight font-mono text-slate-900 dark:text-white select-none">
            {formattedTime}
          </div>
          {activeCourse && (
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Focusing on <strong>{activeCourse.name}</strong>
            </div>
          )}
        </div>

        {/* Subtle Progress Bar */}
        <div className="max-w-xs mx-auto w-full h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-slate-900 dark:bg-white transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Timer Controls */}
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={toggleTimer}
            className="py-2.5 px-6 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-900 text-white rounded-lg text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors shadow-xs"
          >
            {isRunning ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>Start Session</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={resetTimer}
            className="p-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer transition-colors"
            title="Reset Timer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Duration presets */}
        {mode === "work" && (
          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400 pt-2">
            {[25, 45, 60].map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => selectDuration(mins)}
                className={`py-1 px-3 rounded-md transition-colors cursor-pointer ${
                  timerDurationMinutes === mins
                    ? "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-medium"
                    : "hover:text-slate-700 dark:hover:text-slate-300"
                }`}
              >
                {mins}m
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Clean Hours Studied Count Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
        <div className="space-y-1">
          <div className="text-slate-500 dark:text-slate-400">
            Study Hours Tracker
          </div>
          <div className="font-medium text-slate-900 dark:text-white">
            <span className="text-base font-bold font-mono">{totalHoursAll}h</span> total studied ·{" "}
            {activeCourse && (
              <span>
                <strong>{activeCourseHours}h</strong> logged for {activeCourse.name} (target: {activeCourseTarget}h)
              </span>
            )}
            {completedSessions > 0 && (
              <span className="text-slate-400 ml-2">· {completedSessions} sessions done today</span>
            )}
          </div>
        </div>

        {/* Quick Log Buttons */}
        {activeCourse && (
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-slate-400">Quick add:</span>
            <button
              type="button"
              onClick={() => onLogStudyHour(activeCourse.id, 0.5)}
              className="py-1 px-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-md font-medium cursor-pointer transition-colors"
            >
              +30m
            </button>
            <button
              type="button"
              onClick={() => onLogStudyHour(activeCourse.id, 1)}
              className="py-1 px-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-md font-medium cursor-pointer transition-colors"
            >
              +1h
            </button>
          </div>
        )}
      </div>

      {/* Imported Study Materials Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Study Materials
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Files and notes for {activeCourse ? activeCourse.name : "all subjects"}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenImportModal(activeCourse?.id)}
            className="py-1.5 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-slate-500" />
            <span>Import File</span>
          </button>
        </div>

        {subjectMaterials.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
            No study materials imported yet. Click &quot;Import File&quot; to upload PDFs or notes.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {subjectMaterials.map((mat) => (
              <div
                key={mat.id}
                className="py-3 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="font-medium text-slate-900 dark:text-white truncate">
                      {mat.title || mat.fileName}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {mat.fileName} · {mat.fileSizeFormatted} · {mat.uploadDate}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setReadingMaterial(mat)}
                  className="py-1 px-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-md font-medium text-xs cursor-pointer transition-colors shrink-0"
                >
                  Read
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reader Modal */}
      {readingMaterial && (
        <StudyMaterialReaderModal
          material={readingMaterial}
          course={courses.find((c) => c.id === readingMaterial.subjectId)}
          onClose={() => setReadingMaterial(null)}
        />
      )}
    </div>
  );
};
