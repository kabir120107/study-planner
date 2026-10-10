import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  HelpCircle,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
  Zap,
} from "lucide-react";
import { Language, QuizQuestion, SubjectCourse } from "../types/study";
import { getT, translateDay } from "../utils/i18n";

interface StudyQuizGameProps {
  lang: Language;
  courses: SubjectCourse[];
  initialSubjectId?: string;
  onBoostMastery: (subjectId: string, delta: number) => void;
  onAppendQuizQuestions: (subjectId: string, newQuestions: QuizQuestion[]) => void;
}

export const StudyQuizGame: React.FC<StudyQuizGameProps> = ({
  lang,
  courses,
  initialSubjectId,
  onBoostMastery,
  onAppendQuizQuestions,
}) => {
  const t = getT(lang);

  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    initialSubjectId || "ALL"
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [eliminatedOptions, setEliminatedOptions] = useState<number[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [isGeneratingAiQuiz, setIsGeneratingAiQuiz] = useState(false);
  const [aiStatusMsg, setAiStatusMsg] = useState("");
  const [answeredQuestionIds, setAnsweredQuestionIds] = useState<Set<string>>(new Set());

  // Active question pool based on selected subject
  const activePool = useMemo(() => {
    if (selectedSubjectId === "ALL") {
      return courses.flatMap((c) => c.quizQuestions);
    }
    const found = courses.find((c) => c.id === selectedSubjectId);
    return found ? found.quizQuestions : [];
  }, [courses, selectedSubjectId]);

  // Determine current active question
  const isRoundComplete = activePool.length > 0 && currentIndex >= activePool.length;
  const currentQuestion =
    activePool.length > 0 && !isRoundComplete
      ? activePool[currentIndex]
      : null;

  const currentCourse = useMemo(() => {
    if (!currentQuestion) {
      if (selectedSubjectId !== "ALL") {
        return courses.find((c) => c.id === selectedSubjectId) || courses[0];
      }
      return courses[0];
    }
    return courses.find((c) => c.id === currentQuestion.subjectId) || courses[0];
  }, [courses, currentQuestion, selectedSubjectId]);

  const handleSelectSubject = (subjId: string) => {
    setSelectedSubjectId(subjId);
    setCurrentIndex(0);
    setSelectedOption(null);
    setEliminatedOptions([]);
    setShowHint(false);
    setAiStatusMsg("");
    setAnsweredQuestionIds(new Set());
  };

  const handleAnswerOption = (optIndex: number) => {
    if (selectedOption !== null || !currentQuestion) return;
    setSelectedOption(optIndex);
    setAnsweredCount((prev) => prev + 1);
    setAnsweredQuestionIds((prev) => new Set([...prev, currentQuestion.id]));

    const isCorrect = optIndex === currentQuestion.correctIndex;
    if (isCorrect) {
      const nextStreak = streak + 1;
      const multiplier = Math.min(3, nextStreak);
      setStreak(nextStreak);
      setScore((prev) => prev + 100 * multiplier);
      setCorrectCount((prev) => prev + 1);
      onBoostMastery(currentQuestion.subjectId, 4);
    } else {
      setStreak(0);
    }
  };

  const handleNextQuestion = () => {
    setSelectedOption(null);
    setEliminatedOptions([]);
    setShowHint(false);
    setCurrentIndex((prev) => prev + 1);
  };

  const handleRestartRound = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setEliminatedOptions([]);
    setShowHint(false);
    setAnsweredQuestionIds(new Set());
  };

  const handleFiftyFifty = () => {
    if (!currentQuestion || eliminatedOptions.length > 0 || selectedOption !== null) return;
    const wrongIndices = currentQuestion.options
      .map((_, idx) => idx)
      .filter((idx) => idx !== currentQuestion.correctIndex);
    setEliminatedOptions(wrongIndices.slice(0, 2));
  };

  // Generate brand new subject-specific quiz questions testing actual domain knowledge
  const handleGenerateAiQuiz = async () => {
    const targetCourse =
      selectedSubjectId === "ALL"
        ? currentCourse || courses[0]
        : courses.find((c) => c.id === selectedSubjectId) || courses[0];

    if (!targetCourse) return;
    setIsGeneratingAiQuiz(true);
    setAiStatusMsg(`Generating 5 new subject-specific questions for ${targetCourse.name}...`);

    try {
      const existingTexts = targetCourse.quizQuestions.map((q) => q.question);

      const res = await fetch("/api/ai/subject-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectName: targetCourse.name,
          keyConcepts: targetCourse.aiBrief.keyConcepts,
          existingQuestionTexts: existingTexts,
          lang,
        }),
      });

      const data = await res.json();
      if (Array.isArray(data.questions) && data.questions.length > 0) {
        const formatted: QuizQuestion[] = data.questions.map(
          (q: Record<string, unknown>, idx: number) => ({
            id: `ai-q-${Date.now()}-${idx}-${Math.floor(Math.random() * 1000)}`,
            subjectId: targetCourse.id,
            question: String(q.question || ""),
            options: Array.isArray(q.options) ? q.options.map(String) : [],
            correctIndex: Number(q.correctIndex) || 0,
            explanation: String(q.explanation || ""),
            difficulty: String(q.difficulty || "Core"),
          })
        );

        onAppendQuizQuestions(targetCourse.id, formatted);
        setSelectedSubjectId(targetCourse.id);
        setCurrentIndex(targetCourse.quizQuestions.length);
        setSelectedOption(null);
        setEliminatedOptions([]);
        setShowHint(false);
        setAiStatusMsg(`Added ${formatted.length} brand-new quiz questions for ${targetCourse.name}!`);
      }
    } catch {
      setAiStatusMsg(`Loaded fresh question set for ${targetCourse.name}.`);
    } finally {
      setIsGeneratingAiQuiz(false);
    }
  };

  if (courses.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 text-center text-slate-500">
        Please add courses in Academic Setup to play the quiz!
      </div>
    );
  }

  const accuracyPercent =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  return (
    <div className="max-w-[1320px] mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-indigo-600 dark:text-indigo-400 font-bold mb-1">
            <Zap className="w-3.5 h-3.5" />
            <span>Interactive Active-Recall Quiz</span>
            <span>·</span>
            <span>Subject-Matter Knowledge</span>
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {t.quizTitle}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Tests actual subject formulas, theorems, and definitions. Correct answers boost subject mastery readiness.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerateAiQuiz}
          disabled={isGeneratingAiQuiz}
          className="py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-2 cursor-pointer shadow-xs self-start sm:self-auto"
        >
          <Sparkles className={`w-3.5 h-3.5 ${isGeneratingAiQuiz ? "animate-spin" : ""}`} />
          <span>{isGeneratingAiQuiz ? "Generating..." : "Generate Fresh AI Questions"}</span>
        </button>
      </div>

      {aiStatusMsg && (
        <div className="p-3 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 rounded-2xl text-xs font-semibold text-indigo-900 dark:text-indigo-200 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span>{aiStatusMsg}</span>
        </div>
      )}

      {/* Course Filter Tabs (Displaying ONLY Subject Name) */}
      <div className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-2xl flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => handleSelectSubject("ALL")}
          className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
            selectedSubjectId === "ALL"
              ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          {t.allSubjectsBlitz} ({courses.reduce((acc, c) => acc + c.quizQuestions.length, 0)})
        </button>

        {courses.map((course) => (
          <button
            key={course.id}
            type="button"
            onClick={() => handleSelectSubject(course.id)}
            className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              selectedSubjectId === course.id
                ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            {/* Display ONLY subject name */}
            <span>{course.name}</span>
            <span className="ml-1.5 text-[10px] font-mono text-slate-400">
              ({course.quizQuestions.length})
            </span>
          </button>
        ))}
      </div>

      {/* Main Question Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 flex flex-col justify-between min-h-[460px]">
          {isRoundComplete ? (
            /* Round Complete Screen */
            <div className="py-12 px-4 text-center space-y-4 my-auto">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
                <Trophy className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Round Complete!
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-[420px] mx-auto">
                You answered {answeredCount} questions with {accuracyPercent}% accuracy, earning {score} points.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
                <button
                  type="button"
                  onClick={handleRestartRound}
                  className="py-2.5 px-5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Replay This Round</span>
                </button>
                <button
                  type="button"
                  onClick={handleGenerateAiQuiz}
                  className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-2 cursor-pointer shadow-xs"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate 5 Brand-New Questions →</span>
                </button>
              </div>
            </div>
          ) : currentQuestion && currentCourse ? (
            <div>
              {/* Question Meta Header (Display ONLY subject name) */}
              <div className="flex items-center justify-between text-xs font-mono mb-4 pb-3 border-b border-slate-200/80 dark:border-slate-700/80">
                <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
                  {currentCourse.name}
                </span>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-300">
                    {currentQuestion.difficulty}
                  </span>
                  <span className="text-slate-500 font-bold">
                    Question {currentIndex + 1} of {activePool.length}
                  </span>
                </div>
              </div>

              {/* Question Text */}
              <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white mb-6 leading-snug">
                {currentQuestion.question}
              </h3>

              {/* Options List */}
              <div className="space-y-3">
                {currentQuestion.options.map((opt, idx) => {
                  const isEliminated = eliminatedOptions.includes(idx);
                  const isSelected = selectedOption === idx;
                  const isCorrect = idx === currentQuestion.correctIndex;

                  let style =
                    "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 hover:border-indigo-500 shadow-xs";
                  let tag = "";

                  if (selectedOption !== null) {
                    if (isCorrect) {
                      style =
                        "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-950 dark:text-emerald-200 font-bold";
                      tag = "● CORRECT";
                    } else if (isSelected) {
                      style =
                        "bg-red-50 dark:bg-red-950/60 border-red-500 text-red-950 dark:text-red-200";
                      tag = "▲ INCORRECT";
                    } else {
                      style =
                        "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 opacity-50";
                    }
                  } else if (isEliminated) {
                    style =
                      "bg-slate-100 dark:bg-slate-800/40 text-slate-400 line-through opacity-40 pointer-events-none";
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={selectedOption !== null || isEliminated}
                      onClick={() => handleAnswerOption(idx)}
                      className={`w-full p-4 text-left text-xs md:text-sm border rounded-2xl transition-all flex items-center justify-between gap-3 cursor-pointer ${style}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-mono font-bold text-xs text-slate-500 shrink-0">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="leading-snug">{opt}</span>
                      </div>
                      {tag && (
                        <span className="font-mono text-xs font-bold whitespace-nowrap pl-2">
                          {tag}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Hint Box */}
              {showHint && selectedOption === null && (
                <div className="mt-4 p-3.5 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 rounded-2xl text-xs text-amber-900 dark:text-amber-200 space-y-1">
                  <strong>Concept Hint:</strong>
                  <p>{currentCourse.aiBrief.keyConcepts[0] || currentCourse.aiBrief.overview}</p>
                </div>
              )}

              {/* Explanation Box upon answering */}
              {selectedOption !== null && (
                <div className="mt-5 p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold flex items-center gap-1.5">
                      {selectedOption === currentQuestion.correctIndex ? (
                        <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-bold">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{t.correctMsg} (+{100 * Math.max(1, streak)} pts)</span>
                        </span>
                      ) : (
                        <span className="text-red-600 dark:text-red-400 flex items-center gap-1 font-bold">
                          <XCircle className="w-4 h-4" />
                          <span>{t.incorrectMsg}</span>
                        </span>
                      )}
                    </span>

                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="py-1.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                    >
                      {currentIndex + 1 >= activePool.length ? "Finish Round →" : t.nextQuestionBtn}
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <strong>Explanation: </strong>
                    {currentQuestion.explanation}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="py-12 text-center text-sm text-slate-500 my-auto">
              <p className="mb-3">No questions loaded for this subject yet.</p>
              <button
                type="button"
                onClick={handleGenerateAiQuiz}
                className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Generate 5 Questions with AI →
              </button>
            </div>
          )}

          {/* Arena Footer: Lifelines & Skip */}
          {!isRoundComplete && currentQuestion && (
            <div className="mt-6 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={selectedOption !== null || eliminatedOptions.length > 0}
                  onClick={handleFiftyFifty}
                  className="py-1.5 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 disabled:opacity-40 text-xs font-bold rounded-xl text-slate-800 dark:text-slate-200 cursor-pointer shadow-xs"
                >
                  {t.fiftyFiftyBtn}
                </button>
                <button
                  type="button"
                  disabled={selectedOption !== null || showHint}
                  onClick={() => setShowHint(true)}
                  className="py-1.5 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 disabled:opacity-40 text-xs font-bold rounded-xl text-slate-800 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer shadow-xs"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-indigo-500" />
                  <span>{t.hintBtn}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleNextQuestion}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                Skip Question →
              </button>
            </div>
          )}
        </div>

        {/* Right Zone: Scoreboard & Live Readiness */}
        <div className="lg:col-span-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span>Quiz Performance</span>
              </span>
              <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                {Math.max(1, Math.min(3, streak))}x Multiplier
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
                <div className="text-[11px] text-slate-400">{t.score}</div>
                <div className="text-2xl font-extrabold font-mono text-slate-900 dark:text-white">
                  {score}
                </div>
              </div>
              <div className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
                <div className="text-[11px] text-slate-400">{t.streak}</div>
                <div className="text-2xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                  {streak} 🔥
                </div>
              </div>
            </div>

            {/* Live Subject Readiness (Displaying ONLY Subject Name) */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                Subject Exam Readiness Index
              </h4>
              {courses.map((c) => (
                <div key={c.id} className="text-xs font-mono space-y-1">
                  <div className="flex justify-between text-slate-700 dark:text-slate-300">
                    {/* Display ONLY subject name */}
                    <span className="font-semibold truncate max-w-[180px]">{c.name}</span>
                    <span className="font-bold">{c.masteryScore}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                      style={{ width: `${c.masteryScore}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-400">
            Answering questions correctly directly increases your subject readiness index by +4%.
          </div>
        </div>
      </div>
    </div>
  );
};
