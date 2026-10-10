import React from "react";
import {
  BarChart3,
  Calendar,
  GraduationCap,
  Gamepad2,
  LogOut,
  Timer,
  User,
  LayoutDashboard,
  Upload,
  X,
} from "lucide-react";
import { Language, NavTab, StudentUser, SubjectCourse } from "../types/study";
import { getT } from "../utils/i18n";

interface MyStudyLifeSidebarProps {
  lang: Language;
  student: StudentUser;
  courses: SubjectCourse[];
  activeTab: NavTab;
  onChangeTab: (tab: NavTab) => void;
  onLogout: () => void;
  onOpenSetup: () => void;
  onOpenImportModal: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const MyStudyLifeSidebar: React.FC<MyStudyLifeSidebarProps> = ({
  lang,
  student,
  courses,
  activeTab,
  onChangeTab,
  onLogout,
  onOpenSetup,
  onOpenImportModal,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const t = getT(lang);

  const navItems: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "dashboard", label: t.tabDashboard, icon: LayoutDashboard },
    { id: "schedule", label: t.tabSchedule, icon: Calendar },
    { id: "pomodoro", label: t.tabPomodoro, icon: Timer },
    { id: "analytics", label: t.tabAnalytics, icon: BarChart3 },
    { id: "quiz", label: t.tabQuiz, icon: Gamepad2 },
  ];

  const handleNavClick = (id: NavTab) => {
    onChangeTab(id);
    if (onCloseMobile) onCloseMobile();
  };

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between py-5 px-3.5">
      <div>
        {/* Brand Lockup */}
        <div className="flex items-center justify-between px-2 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-white flex items-center justify-center text-white dark:text-slate-900 font-bold">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                {t.appName}
              </div>
              <div className="text-[10px] text-slate-400">
                Study Planner
              </div>
            </div>
          </div>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="md:hidden p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick Action: Import Study Material */}
        <div className="mb-4">
          <button
            type="button"
            onClick={() => {
              onOpenImportModal();
              if (onCloseMobile) onCloseMobile();
            }}
            className="w-full py-2 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-slate-500" />
            <span>Import Material</span>
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Card & Settings */}
      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <button
          type="button"
          onClick={() => {
            onOpenSetup();
            if (onCloseMobile) onCloseMobile();
          }}
          className="w-full py-1.5 px-2.5 text-left text-xs hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer text-slate-600 dark:text-slate-400"
        >
          <div className="font-medium text-slate-900 dark:text-white flex items-center justify-between">
            <span>Manage Subjects</span>
            <span className="text-[10px] text-slate-400">
              {courses.length} subjects
            </span>
          </div>
        </button>

        <div className="flex items-center justify-between px-2 pt-1 text-xs">
          <div className="flex items-center gap-2 truncate pr-2">
            <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 shrink-0">
              <User className="w-3 h-3" />
            </div>
            <div className="truncate">
              <div className="font-medium text-slate-900 dark:text-white truncate">
                {student.name || "Student"}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            title={t.logout}
            className="p-1 text-slate-400 hover:text-red-500 rounded cursor-pointer transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:flex flex-col w-56 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative w-64 max-w-[80vw] bg-white dark:bg-slate-900 h-full shadow-xl flex flex-col z-10">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

// Mobile Bottom Navigation Bar
interface MyStudyLifeMobileNavProps {
  activeTab: NavTab;
  onChangeTab: (tab: NavTab) => void;
  onOpenMobileMenu: () => void;
}

export const MyStudyLifeMobileNav: React.FC<MyStudyLifeMobileNavProps> = ({
  activeTab,
  onChangeTab,
  onOpenMobileMenu,
}) => {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-t border-slate-200 dark:border-slate-800 px-2 py-1.5 flex items-center justify-around shadow-sm">
      <button
        type="button"
        onClick={() => onChangeTab("dashboard")}
        className={`flex flex-col items-center py-1 px-2.5 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
          activeTab === "dashboard"
            ? "text-slate-900 dark:text-white font-bold"
            : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
        }`}
      >
        <LayoutDashboard className="w-4 h-4 mb-0.5" />
        <span>Home</span>
      </button>

      <button
        type="button"
        onClick={() => onChangeTab("schedule")}
        className={`flex flex-col items-center py-1 px-2.5 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
          activeTab === "schedule"
            ? "text-slate-900 dark:text-white font-bold"
            : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
        }`}
      >
        <Calendar className="w-4 h-4 mb-0.5" />
        <span>Schedule</span>
      </button>

      <button
        type="button"
        onClick={() => onChangeTab("pomodoro")}
        className={`flex flex-col items-center py-1 px-2.5 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
          activeTab === "pomodoro"
            ? "text-slate-900 dark:text-white font-bold"
            : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
        }`}
      >
        <Timer className="w-4 h-4 mb-0.5" />
        <span>Timer</span>
      </button>

      <button
        type="button"
        onClick={() => onChangeTab("analytics")}
        className={`flex flex-col items-center py-1 px-2.5 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
          activeTab === "analytics"
            ? "text-slate-900 dark:text-white font-bold"
            : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
        }`}
      >
        <BarChart3 className="w-4 h-4 mb-0.5" />
        <span>Analytics</span>
      </button>

      <button
        type="button"
        onClick={() => onChangeTab("quiz")}
        className={`flex flex-col items-center py-1 px-2.5 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
          activeTab === "quiz"
            ? "text-slate-900 dark:text-white font-bold"
            : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
        }`}
      >
        <Gamepad2 className="w-4 h-4 mb-0.5" />
        <span>Quiz</span>
      </button>

      <button
        type="button"
        onClick={onOpenMobileMenu}
        className="flex flex-col items-center py-1 px-2.5 rounded-lg text-[10px] font-medium text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
        title="More Options"
      >
        <GraduationCap className="w-4 h-4 mb-0.5" />
        <span>More</span>
      </button>
    </nav>
  );
};
