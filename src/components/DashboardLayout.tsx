import React, { useState, useEffect, useRef } from "react";
import {
  LayoutDashboard,
  MessageSquare,
  BookOpen,
  FileText,
  Brain,
  Award,
  BookMarked,
  Calendar,
  FolderOpen,
  BarChart3,
  History as HistoryIcon,
  Star,
  Settings as SettingsIcon,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Search,
  Bell,
  LogOut,
  User,
  Globe,
  Sun,
  Moon,
  Sparkles,
  Archive,
  Compass
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { RoutePath, useRouter } from "../providers/RouterProvider";
import { useAuth } from "../providers/AuthProvider";
import { useLanguage } from "../providers/LanguageProvider";
import { useTheme } from "../providers/ThemeProvider";
import { useToast } from "../providers/ToastProvider";
import { GlobalSearchView } from "./GlobalSearchView";

interface DashboardLayoutProps {
  children: React.ReactNode;
  chatSessions?: any[];
  activeChatSessionId?: string | null;
  setActiveChatSessionId?: (id: string | null) => void;
  createChatSession?: (title: string) => any;
  addChatMessage?: (sessionId: string, role: "user" | "assistant", content: string) => string;
  deleteChatSession?: (id: string) => void;
  renameChatSession?: (id: string, newTitle: string) => void;
  pinChatSession?: (id: string) => void;
  archiveChatSession?: (id: string) => void;
  duplicateChatSession?: (id: string) => void;
  summaries?: any[];
  quizzes?: any[];
  flashcardDecks?: any[];
  studyPlans?: any[];
  documents?: any[];
  explanations?: any[];
  knowledgeNodes?: any[];
  saveSummary?: any;
  deleteSummary?: (id: string) => void;
  saveExplanation?: any;
  deleteExplanation?: (id: string) => void;
  saveQuiz?: any;
  updateQuizScore?: any;
  deleteQuiz?: (id: string) => void;
  saveFlashcardDeck?: any;
  deleteFlashcardDeck?: (id: string) => void;
  saveStudyPlan?: any;
  deleteStudyPlan?: (id: string) => void;
  toggleFavoriteDocument?: (id: string) => void;
  deleteDocument?: (id: string) => void;
  renameDocument?: (id: string, newName: string) => void;
}

export function DashboardLayout({
  children,
  chatSessions = [],
  activeChatSessionId = null,
  setActiveChatSessionId = () => {},
  createChatSession = () => ({ id: "" }),
  addChatMessage = () => "",
  deleteChatSession = () => {},
  renameChatSession = () => {},
  pinChatSession = () => {},
  archiveChatSession = () => {},
  duplicateChatSession = () => {},
  summaries = [],
  quizzes = [],
  flashcardDecks = [],
  studyPlans = [],
  documents = [],
  explanations = [],
  knowledgeNodes = [],
  saveSummary = () => {},
  deleteSummary = () => {},
  saveExplanation = () => {},
  deleteExplanation = () => {},
  saveQuiz = () => {},
  updateQuizScore = () => {},
  deleteQuiz = () => {},
  saveFlashcardDeck = () => {},
  deleteFlashcardDeck = () => {},
  saveStudyPlan = () => {},
  deleteStudyPlan = () => {},
  toggleFavoriteDocument = () => {},
  deleteDocument = () => {},
  renameDocument = () => {},
}: DashboardLayoutProps) {
  const { currentPath, navigateTo } = useRouter();
  const { user, signOut } = useAuth();
  const { language, toggleLanguage, dir } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();

  const isRealUser = !!(
    user &&
    user.email &&
    user.email !== "user@studygen.ai" &&
    user.displayName !== "Academic User" &&
    user.displayName !== "Academic" &&
    !user.email.endsWith("@studygen.local")
  );

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  // Close menus on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Sync mobile drawer close with resize
  useEffect(() => {
    function handleResize() {
      if (window.innerWidth >= 1024) {
        setIsMobileOpen(false);
      }
    }
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Translations for layout
  const l = {
    en: {
      searchPlaceholder: "Search study materials, summaries, or flashcards...",
      searchTitle: "Global Search",
      noNotifications: "No new notifications.",
      notificationsTitle: "Notifications",
      profileSettings: "Account Settings",
      logout: "Log Out",
      guest: "Guest",
      collapse: "Collapse Sidebar",
      expand: "Expand Sidebar",
      studyMaterialCTA: "Upload study material",
      welcomeBack: "Welcome back",
      searchAction: "Search (Press / to focus)",
      themeLight: "Switch to Light Mode",
      themeDark: "Switch to Dark Mode",
      langSwitch: "Switch Language",
      dashboard: "Dashboard",
      chat: "AI Assistant",
      knowledgeBase: "Knowledge Base",
      summaries: "Smart Summaries",
      aiExplain: "AI Explain",
      quizzes: "Quiz Generator",
      flashcards: "Flashcards",
      studyPlanner: "Study Planner",
      documents: "Documents",
      analytics: "Analytics",
      history: "History",
      favorites: "Favorites",
      settings: "Settings",
      archivedChats: "Archived Chats",
    },
    ar: {
      searchPlaceholder: "البحث في المواد الدراسية، الملخصات، أو البطاقات...",
      searchTitle: "البحث الشامل",
      noNotifications: "لا توجد إشعارات جديدة.",
      notificationsTitle: "الإشعارات",
      profileSettings: "إعدادات الحساب",
      logout: "تسجيل الخروج",
      guest: "زائر",
      collapse: "طي الشريط الجانبي",
      expand: "توسيع الشريط الجانبي",
      studyMaterialCTA: "رفع مادة دراسية",
      welcomeBack: "مرحباً بعودتك",
      searchAction: "البحث (اضغط / للتركيز)",
      themeLight: "التحويل للوضع المضيء",
      themeDark: "التحويل للوضع المظلم",
      langSwitch: "تغيير اللغة",
      dashboard: "لوحة التحكم",
      chat: "المساعد الذكي",
      knowledgeBase: "قاعدة المعرفة",
      summaries: "الملخصات الذكية",
      aiExplain: "الشرح الذكي",
      quizzes: "مولد الاختبارات",
      flashcards: "البطاقات التعليمية",
      studyPlanner: "مخطط الدراسة",
      documents: "المستندات",
      analytics: "التحليلات",
      history: "السجل",
      favorites: "المفضلة",
      settings: "الإعدادات",
      archivedChats: "المحادثات المؤرشفة",
    },
  }[language];

  // Define sidebar items matching exact requirements
  const menuItems = [
    { id: "dashboard", label: l.dashboard, icon: LayoutDashboard },
    { id: "chat", label: l.chat, icon: MessageSquare },
    { id: "knowledge-base", label: l.knowledgeBase, icon: BookOpen },
    { id: "summaries", label: l.summaries, icon: FileText },
    { id: "ai-explain", label: l.aiExplain, icon: Brain },
    { id: "quizzes", label: l.quizzes, icon: Award },
    { id: "flashcards", label: l.flashcards, icon: BookMarked },
    { id: "study-planner", label: l.studyPlanner, icon: Calendar },
    { id: "documents", label: l.documents, icon: FolderOpen },
    { id: "archived-chats", label: l.archivedChats, icon: Archive },
    { id: "analytics", label: l.analytics, icon: BarChart3 },
    { id: "history", label: l.history, icon: HistoryIcon },
    { id: "favorites", label: l.favorites, icon: Star },
    { id: "settings", label: l.settings, icon: SettingsIcon },
  ];

  // Get active item details
  const activeItem = menuItems.find((item) => item.id === currentPath) || menuItems[0];

  const handleResetWorkspace = async () => {
    try {
      setIsResetConfirmOpen(false);
      await signOut();
      showToast(
        language === "en" 
          ? "Workspace has been completely cleared." 
          : "تم مسح مساحة العمل بالكامل بنجاح.", 
        "success"
      );
    } catch (err: any) {
      showToast(err?.message || "Failed to clear workspace.", "error");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors duration-300">
      
      {/* 1. DESKTOP/TABLET SIDEBAR */}
      <aside
        className={`hidden md:flex flex-col shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/40 backdrop-blur-xl transition-all duration-300 relative z-30
          ${isCollapsed ? "w-20" : "w-64"}`}
        aria-label="Sidebar Navigation"
      >
        {/* Sidebar Header */}
        <div className="h-16 flex items-center px-4 justify-between border-b border-slate-200/50 dark:border-slate-800/50">
          <button
            onClick={() => navigateTo("dashboard")}
            className="flex items-center gap-2.5 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-xl p-1 text-left rtl:text-right"
          >
            <div className="p-2 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/10">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="font-display font-black text-sm tracking-tight bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent"
              >
                StudyGen AI Pro
              </motion.div>
            )}
          </button>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5 scrollbar-thin">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id as RoutePath)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 relative group outline-none focus-visible:ring-2 focus-visible:ring-indigo-500
                  ${
                    isActive
                      ? "bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-650 dark:text-indigo-400"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100/50 dark:hover:bg-slate-900/40"
                  }`}
                aria-current={isActive ? "page" : undefined}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300"}`} />
                {!isCollapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="truncate"
                  >
                    {item.label}
                  </motion.span>
                )}
                {isCollapsed && (
                  <div className="absolute left-full ml-2 px-2.5 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50 shadow-md">
                    {item.label}
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Workspace Actions section */}
        <div className="mt-auto px-2 py-3 border-t border-slate-200/50 dark:border-slate-800/50 space-y-1">
          {/* Back to Landing Page Button */}
          <button
            onClick={() => navigateTo("home")}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 group outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 text-slate-650 dark:text-slate-350 hover:text-slate-950 dark:hover:text-slate-100 hover:bg-slate-100/50 dark:hover:bg-slate-900/40"
            title={isCollapsed ? (language === "en" ? "Back to Landing Page" : "العودة للرئيسية") : undefined}
          >
            <Compass className="w-5 h-5 shrink-0 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
            {!isCollapsed && (
              <span className="truncate">
                {language === "en" ? "Landing Page" : "الصفحة الرئيسية"}
              </span>
            )}
          </button>

          {/* Reset Workspace Button */}
          <button
            onClick={() => setIsResetConfirmOpen(true)}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 group outline-none focus-visible:ring-2 focus-visible:ring-rose-500 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/25"
            title={isCollapsed ? (language === "en" ? "Reset Workspace" : "إعادة تعيين مساحة العمل") : undefined}
          >
            <HistoryIcon className="w-5 h-5 shrink-0 text-rose-400 group-hover:text-rose-600" />
            {!isCollapsed && (
              <span className="truncate">
                {language === "en" ? "Reset Workspace" : "إعادة تعيين العمل"}
              </span>
            )}
          </button>
        </div>

        {/* Collapse Button */}
        <div className="p-4 border-t border-slate-200/50 dark:border-slate-800/50 flex justify-end">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 transition-all outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            aria-label={isCollapsed ? l.expand : l.collapse}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>
      </aside>

      {/* 2. MOBILE DRAWER OVERLAY & SIDEBAR */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden"
            />
            {/* Slide-over Drawer */}
            <motion.aside
              initial={{ x: dir === "rtl" ? "100%" : "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: dir === "rtl" ? "100%" : "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="fixed top-0 bottom-0 left-0 right-auto w-72 bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 z-50 flex flex-col md:hidden shadow-2xl"
              aria-label="Mobile Navigation"
            >
              {/* Header inside Mobile Drawer */}
              <div className="h-16 flex items-center px-4 justify-between border-b border-slate-200 dark:border-slate-850">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                    <Sparkles className="w-5 h-5 animate-pulse" />
                  </div>
                  <span className="font-display font-black text-sm tracking-tight bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
                    StudyGen AI Pro
                  </span>
                </div>
                <button
                  onClick={() => setIsMobileOpen(false)}
                  className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation list */}
              <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5 scrollbar-none">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentPath === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        navigateTo(item.id as RoutePath);
                        setIsMobileOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500
                        ${
                          isActive
                            ? "bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-650 dark:text-indigo-400"
                            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100/50 dark:hover:bg-slate-900/40"
                        }`}
                      aria-current={isActive ? "page" : undefined}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400"}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Mobile Drawer Footer with Workspace Management */}
              <div className="p-4 border-t border-slate-200/50 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/10 space-y-2">
                <button
                  onClick={() => {
                    navigateTo("home");
                    setIsMobileOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-all outline-none"
                >
                  <Compass className="w-4 h-4 text-slate-450" />
                  <span>{language === "en" ? "Back to Landing Page" : "العودة للرئيسية"}</span>
                </button>
                <button
                  onClick={() => {
                    setIsResetConfirmOpen(true);
                    setIsMobileOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900/30 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-xs font-bold transition-all"
                >
                  <HistoryIcon className="w-4 h-4 text-rose-500" />
                  <span>{language === "en" ? "Reset Workspace" : "إعادة تعيين مساحة العمل"}</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* 3. MAIN WORKSPACE CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        
        {/* STICKY HEADER */}
        <header className="sticky top-0 z-20 h-16 border-b border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-950/60 backdrop-blur-xl flex items-center justify-between px-4 sm:px-6 transition-all duration-300">
          
          {/* Left panel: Burger menu + Dynamic Page Title */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileOpen(true)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 md:hidden outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex flex-col">
              <h2 className="font-display font-extrabold text-sm sm:text-base md:text-lg text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5 capitalize">
                {activeItem?.label}
              </h2>
            </div>
          </div>

          {/* Right panel: Search, Notifications, Switchers, Profile */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            
            {/* Global Search Button (UI Only) */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              aria-label={l.searchAction}
              title={l.searchAction}
            >
              <Search className="w-4.5 h-4.5" />
            </button>

            {/* Notifications Button */}
            <div className="relative" ref={notificationsRef}>
              <button
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 relative"
                aria-label="View notifications"
                aria-expanded={isNotificationsOpen}
              >
                <Bell className="w-4.5 h-4.5" />
                {/* Active notification indicator dot */}
                {isRealUser && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-600 dark:bg-indigo-500 animate-pulse" />
                )}
              </button>

              {/* Notifications Dropdown UI */}
              <AnimatePresence>
                {isNotificationsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-4 text-center z-50"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2 mb-3">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{l.notificationsTitle}</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 py-4">{l.noNotifications}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 flex items-center gap-1 text-xs font-semibold"
              aria-label={l.langSwitch}
              title={l.langSwitch}
            >
              <Globe className="w-4.5 h-4.5" />
              <span className="hidden sm:inline uppercase text-[10px]">{language === "en" ? "AR" : "EN"}</span>
            </button>

            {/* Theme Switcher */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              aria-label={theme === "light" ? l.themeDark : l.themeLight}
              title={theme === "light" ? l.themeDark : l.themeLight}
            >
              {theme === "light" ? <Moon className="w-4.5 h-4.5" /> : <Sun className="w-4.5 h-4.5" />}
            </button>

            {/* Divider */}
            <div className="h-6 w-[1px] bg-slate-200 dark:bg-slate-800 mx-1" aria-hidden="true" />

            {/* Workspace Options Menu */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 text-left"
                aria-label="Workspace Options Menu"
                aria-expanded={isProfileOpen}
              >
                <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-650 dark:text-indigo-400 flex items-center justify-center text-xs font-extrabold shadow-sm">
                  <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                </div>
                <span className="hidden lg:inline text-xs font-bold text-slate-700 dark:text-slate-300 max-w-[120px] truncate">
                  {language === "en" ? "Workspace" : "مساحة العمل"}
                </span>
              </button>

              {/* Workspace Options Dropdown UI */}
              <AnimatePresence>
                {isProfileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-2 z-50"
                  >
                    <div className="p-3 border-b border-slate-100 dark:border-slate-800">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                        {language === "en" ? "Local Guest Workspace" : "مساحة عمل الضيف"}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {language === "en" ? "All data saved locally" : "جميع البيانات محفوظة محلياً"}
                      </p>
                    </div>

                    {/* Return to Landing Page */}
                    <button
                      onClick={() => {
                        navigateTo("home");
                        setIsProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-all mt-1"
                    >
                      <Compass className="w-4 h-4 text-slate-400" />
                      <span>{language === "en" ? "Landing Page" : "الصفحة الرئيسية"}</span>
                    </button>

                    {/* Reset Workspace */}
                    <button
                      onClick={() => {
                        setIsResetConfirmOpen(true);
                        setIsProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-all mt-1"
                    >
                      <HistoryIcon className="w-4 h-4 text-rose-500" />
                      <span>{language === "en" ? "Reset Workspace" : "إعادة تعيين مساحة العمل"}</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>
        </header>

        {/* WORKSPACE CONTENT AREA */}
        <main className="flex-1 overflow-y-auto relative p-4 sm:p-6 md:p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>

      {/* GLOBAL SEARCH DIALOG (FULLY INTEGRATED) */}
      <GlobalSearchView
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        navigateTo={navigateTo}
        chatSessions={chatSessions}
        activeChatSessionId={activeChatSessionId}
        setActiveChatSessionId={setActiveChatSessionId}
        createChatSession={createChatSession}
        addChatMessage={addChatMessage}
        deleteChatSession={deleteChatSession}
        renameChatSession={renameChatSession}
        pinChatSession={pinChatSession}
        archiveChatSession={archiveChatSession}
        duplicateChatSession={duplicateChatSession}
        summaries={summaries}
        quizzes={quizzes}
        flashcardDecks={flashcardDecks}
        studyPlans={studyPlans}
        documents={documents}
        explanations={explanations}
        knowledgeNodes={knowledgeNodes}
        saveSummary={saveSummary}
        deleteSummary={deleteSummary}
        saveExplanation={saveExplanation}
        deleteExplanation={deleteExplanation}
        saveQuiz={saveQuiz}
        updateQuizScore={updateQuizScore}
        deleteQuiz={deleteQuiz}
        saveFlashcardDeck={saveFlashcardDeck}
        deleteFlashcardDeck={deleteFlashcardDeck}
        saveStudyPlan={saveStudyPlan}
        deleteStudyPlan={deleteStudyPlan}
        toggleFavoriteDocument={toggleFavoriteDocument}
        deleteDocument={deleteDocument}
        renameDocument={renameDocument}
      />

      {/* PREMIUM RESET WORKSPACE CONFIRMATION DIALOG */}
      <AnimatePresence>
        {isResetConfirmOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop blur overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsResetConfirmOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            />

            {/* Dialog panel */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", duration: 0.3 }}
              className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 space-y-6"
            >
              <div className="flex items-center gap-3 pb-4 border-b border-slate-150 dark:border-slate-800">
                <div className="p-2.5 bg-rose-500/10 text-rose-600 rounded-2xl border border-rose-500/20">
                  <X className="w-5 h-5 text-rose-500" />
                </div>
                <div>
                  <h3 className="font-display font-black text-base text-slate-900 dark:text-white">
                    {language === "en" ? "Reset Workspace?" : "إعادة تعيين مساحة العمل؟"}
                  </h3>
                  <p className="text-[11px] text-rose-600 dark:text-rose-400 font-bold uppercase tracking-wider mt-0.5">
                    {language === "en" ? "This action cannot be undone" : "لا يمكن التراجع عن هذا الإجراء"}
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {language === "en"
                  ? "Are you absolutely sure you want to clear your local workspace? This will permanently erase all custom research chats, active sessions, extracted documents, smart summaries, generated quizzes, flashcard progress, and study plans."
                  : "هل أنت متأكد تمامًا من رغبتك في إعادة تعيين مساحة العمل؟ سيؤدي ذلك إلى حذف جميع المستندات، محادثات الذكاء الاصطناعي، الملخصات الذكية، الاختبارات المخصصة، وخطط الدراسة بشكل نهائي."}
              </p>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsResetConfirmOpen(false)}
                  className="px-4.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold transition-all active:scale-95"
                >
                  {language === "en" ? "Cancel" : "إلغاء"}
                </button>
                <button
                  type="button"
                  onClick={handleResetWorkspace}
                  className="px-4.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all shadow-md active:scale-95 flex items-center gap-2"
                >
                  <LogOut className="w-3.5 h-3.5 rotate-180" />
                  <span>{language === "en" ? "Yes, Erase Everything" : "نعم، امسح كل شيء"}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
export default DashboardLayout;
