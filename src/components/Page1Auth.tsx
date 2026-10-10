import React, { useState } from "react";
import { ArrowRight, CheckCircle2, Lock, Mail, Sparkles, User, UserCheck } from "lucide-react";
import { Language, StudentUser } from "../types/study";
import { getT } from "../utils/i18n";

interface Page1AuthProps {
  lang: Language;
  onSuccess: (user: StudentUser) => void;
}

export const Page1Auth: React.FC<Page1AuthProps> = ({ lang, onSuccess }) => {
  const t = getT(lang);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [major, setMajor] = useState("Computer Science & Engineering");
  const [term, setTerm] = useState("Fall Semester 2026");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setErrorMessage(t.authErrorEmail);
      return;
    }
    if (authMode === "register" && !name.trim()) {
      setErrorMessage(t.authErrorName);
      return;
    }
    if (!password.trim() || password.length < 4) {
      setErrorMessage(t.authErrorPass);
      return;
    }

    setErrorMessage("");
    onSuccess({
      name: name.trim() || email.split("@")[0] || "Student",
      email: email.trim(),
      studentId: `STU-${Math.floor(1000 + Math.random() * 9000)}`,
      major: major.trim() || "General Academic Program",
      term: term.trim() || "Current Term",
      studyFileStatus: "import_later",
      isAuthenticated: true,
      hasCompletedSetup: false,
    });
  };

  const handleQuickDemo = () => {
    onSuccess({
      name: "Alex Rivera",
      email: "alex.rivera@university.edu",
      studentId: "STU-8491",
      major: "Computer Science & Quantitative Economics",
      term: "Fall Semester 2026",
      studyFileStatus: "import_later",
      isAuthenticated: true,
      hasCompletedSetup: false,
    });
  };

  return (
    <div className="max-w-[1100px] mx-auto px-6 py-12 md:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left Column: Brand Hero & Value Proposition */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 text-xs font-mono font-medium rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            <span>{t.tagline}</span>
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            {t.appName}
          </h1>

          <p className="text-base md:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.authSubtitle}
          </p>

          <div className="space-y-3 pt-2">
            <div className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
              <CheckCircle2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              <span>
                <strong>1 Subject per Day Rule:</strong> Zero repetition across the week eliminates cognitive switching friction.
              </span>
            </div>
            <div className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
              <CheckCircle2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              <span>
                <strong>Automated Missed-Day Recovery:</strong> Missed a study session? The system automatically cascades subjects forward without losing tasks.
              </span>
            </div>
            <div className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
              <CheckCircle2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              <span>
                <strong>AI Subject Agent & Quizzes:</strong> Instant high-yield concept breakdowns and active-recall test questions.
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Clean Authentication Form */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-7 md:p-8 shadow-sm">
          {/* Segmented Auth Mode Switch */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => {
                setAuthMode("login");
                setErrorMessage("");
              }}
              className={`flex-1 py-2 px-4 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                authMode === "login"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {t.loginTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("register");
                setErrorMessage("");
              }}
              className={`flex-1 py-2 px-4 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                authMode === "register"
                  ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {t.registerTab}
            </button>
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {authMode === "login" ? t.loginTab : t.registerTab}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {authMode === "login"
                ? "Enter your academic credentials to unlock your study planner."
                : "Create a new student profile in seconds."}
            </p>
          </div>

          {errorMessage && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-lg text-xs font-medium text-red-700 dark:text-red-300">
              ! {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {authMode === "register" && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.nameLabel}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Alex Rivera"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600 dark:focus:border-indigo-400"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t.emailLabel}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@university.edu"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600 dark:focus:border-indigo-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                {t.passwordLabel}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600 dark:focus:border-indigo-400"
                />
              </div>
            </div>

            {authMode === "register" && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t.majorLabel}
                  </label>
                  <input
                    type="text"
                    value={major}
                    onChange={(e) => setMajor(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {t.termLabel}
                  </label>
                  <input
                    type="text"
                    value={term}
                    onChange={(e) => setTerm(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            )}

            <div className="pt-2 space-y-2.5">
              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <span>{authMode === "login" ? t.signInBtn : t.registerBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleQuickDemo}
                className="w-full py-2 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>{t.quickDemoBtn}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
