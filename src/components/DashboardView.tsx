import React from "react";
import {
  Sparkles,
  BookOpen,
  FileText,
  CheckCircle,
  AlertCircle,
  Award,
  BookMarked,
  Calendar,
  MessageSquare,
  Trash2,
  ChevronRight,
  Plus,
  Clock,
  Activity,
  File,
  TrendingUp,
  ExternalLink,
  Brain,
  BarChart3,
  History,
  Heart,
  Search,
  HelpCircle,
  GraduationCap,
  Layers,
  ArrowRight
} from "lucide-react";
import { 
  View, 
  Language, 
  Translations, 
  ChatSession, 
  SummaryItem, 
  QuizItem, 
  FlashcardDeck, 
  StudyPlan, 
  DocumentItem, 
  ActivityItem,
  ExplanationItem
} from "../types";
import { useToast } from "../providers/ToastProvider";
import { motion } from "motion/react";

interface DashboardViewProps {
  setActiveView: (view: View) => void;
  language: Language;
  t: Translations;
  chatSessions: ChatSession[];
  summaries: SummaryItem[];
  quizzes: QuizItem[];
  flashcardDecks: FlashcardDeck[];
  studyPlans: StudyPlan[];
  documents: DocumentItem[];
  activities: ActivityItem[];
  explanations?: ExplanationItem[];
  deleteExplanation?: (id: string) => void;
  addDocument: (name: string, size: string, content?: string, fileType?: string) => void;
  deleteDocument: (id: string) => void;
  deleteSummary: (id: string) => void;
  deleteQuiz: (id: string) => void;
  deleteFlashcardDeck: (id: string) => void;
  deleteStudyPlan: (id: string) => void;
  deleteChatSession: (id: string) => void;
  setActiveChatSessionId: (id: string | null) => void;
}

export function DashboardView({
  setActiveView,
  language,
  t,
  chatSessions,
  summaries,
  quizzes,
  flashcardDecks,
  studyPlans,
  documents,
  activities,
  explanations = [],
  deleteExplanation,
  deleteDocument,
  deleteSummary,
  deleteQuiz,
  deleteFlashcardDeck,
  deleteStudyPlan,
  deleteChatSession,
  setActiveChatSessionId,
}: DashboardViewProps) {
  const { showToast } = useToast();

  // Compute Learning Progress Metrics from REAL data
  const totalQuizzesWithScore = quizzes.filter((q) => q.score !== undefined);
  const quizAccuracy = totalQuizzesWithScore.length > 0
    ? Math.round(
        (totalQuizzesWithScore.reduce((sum, q) => sum + (q.score?.correct || 0), 0) /
          totalQuizzesWithScore.reduce((sum, q) => sum + (q.score?.total || 1), 0)) *
          100
      )
    : 0;

  const totalFlashcards = flashcardDecks.reduce((sum, deck) => sum + (deck.cards?.length || 0), 0);
  const totalActivePlans = studyPlans.length;
  const totalConversations = chatSessions.length;
  const totalSummaries = summaries.length;
  const totalExplanations = explanations.length;

  const hasAnyProgress =
    totalQuizzesWithScore.length > 0 ||
    totalFlashcards > 0 ||
    totalActivePlans > 0 ||
    totalConversations > 0 ||
    totalSummaries > 0;

  // Sort and limit activities passed from store
  const sortedActivities = [...activities]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 6);

  // Widget Translations & Headers
  const labels = {
    en: {
      welcomeTitle: "Academic Hub Dashboard",
      welcomeSubtitle: "Access your personalized learning, dynamic tracking, and generative study modules.",
      learningProgress: "Learning Progress & Performance",
      recentActivity: "Recent Milestones Timeline",
      quickActions: "Quick AI Shortcuts",
      recentDocs: "Recent Study Documents",
      recentChats: "Recent AI Conversations",
      recentSummaries: "Recent Smart Summaries",
      recentQuizzes: "Recent Practice Exams",
      recentFlashcards: "Flashcard Decks",
      recentPlans: "Study Planners",
      recentExplanations: "AI Explanations",

      emptyDocs: "No study materials yet",
      emptyChats: "No active discussions yet",
      emptySummaries: "No summaries created yet",
      emptyQuizzes: "No exams generated yet",
      emptyFlashcards: "No card decks created yet",
      emptyPlans: "No active plans configured",
      emptyExplanations: "No topics explained yet",
      emptyProgress: "Your study progress metrics are compiling...",
      emptyActivity: "No milestones logged yet",

      descDocs: "Upload lectures or textbook chapters inside any study module to index them.",
      descChats: "Interact with the AI Study Assistant to clarify core academic definitions.",
      descSummaries: "Generate bulleted notes or in-depth reference sheets from study resources.",
      descQuizzes: "Assess your comprehension with custom multiple-choice or true/false exams.",
      descFlashcards: "Improve memory recall using custom generated flashcards.",
      descPlans: "Formulate study timetables based on active exam dates and target grades.",
      descExplanations: "Detailed concept dissections will appear here after triggering Explanations.",
      descProgress: "Take practice exams, answer quizzes, or compile revision notes to unlock analytics.",
      descActivity: "Your milestones and interactions with StudyGen AI will appear here.",

      btnView: "View details",
      btnContinue: "Continue",
      btnCreateNew: "Create New",
      btnGenerateNew: "Generate New",
      btnStartNew: "Start New Chat",

      actionNewChat: "New Chat",
      actionSummary: "Generate Summary",
      actionQuiz: "Generate Quiz",
      actionExplain: "Explain Topic",
      actionFlashcard: "Create Flashcards",
      actionStudyPlan: "Generate Study Plan",
      actionDocs: "Open Documents",
      actionAnalytics: "Analytics",
      actionHistory: "Activity History",
      actionFavorites: "Favorites",
    },
    ar: {
      welcomeTitle: "لوحة التحكم الأكاديمية",
      welcomeSubtitle: "الوصول إلى التعلم المخصص والمسارات التفاعلية ووحدات الدراسة الذكية.",
      learningProgress: "التقدم الدراسي والأداء الأكاديمي",
      recentActivity: "سجل الإنجازات الأخير",
      quickActions: "اختصارات الذكاء الاصطناعي السريعة",
      recentDocs: "المستندات الدراسية الأخيرة",
      recentChats: "المحادثات الذكية الأخيرة",
      recentSummaries: "الملخصات الذكية الأخيرة",
      recentQuizzes: "الاختبارات التجريبية الأخيرة",
      recentFlashcards: "مجموعات البطاقات التعليمية",
      recentPlans: "خطط وجداول الدراسة",
      recentExplanations: "شروحات الذكاء الاصطناعي",

      emptyDocs: "لا توجد مستندات بعد",
      emptyChats: "لا توجد محادثات بعد",
      emptySummaries: "لا توجد ملخصات بعد",
      emptyQuizzes: "لا توجد اختبارات بعد",
      emptyFlashcards: "لا توجد مجموعات بطاقات بعد",
      emptyPlans: "لا توجد خطط دراسية نشطة",
      emptyExplanations: "لا توجد مفاهيم مشروحة بعد",
      emptyProgress: "جاري تجميع تحليلات أدائك الدراسي...",
      emptyActivity: "لا توجد أنشطة مسجلة بعد",

      descDocs: "ارفع محاضراتك أو كتبك داخل أي وحدة دراسية لفهرستها وقراءتها.",
      descChats: "تفاعل مع المساعد الدراسي لتوضيح المواضيع الصعبة وتثبيت المفاهيم.",
      descSummaries: "قم بتلخيص محاضراتك الطويلة إلى نقاط واضحة ومنظمة ومفيدة.",
      descQuizzes: "أجب عن اختبارات تفاعلية مخصصة لقياس مهاراتك ومستوى فهمك.",
      descFlashcards: "استخدم بطاقات الاستذكار التفاعلية لمراجعة وتثبيت المفاهيم والمصطلحات.",
      descPlans: "احصل على جداول دراسية مخصصة مناسبة لتواريخ امتحاناتك.",
      descExplanations: "ستظهر هنا المفاهيم الأكاديمية التي طلبت شرحها وتفسيرها بالتفصيل.",
      descProgress: "أجب عن الاختبارات أو أكمل المهام لتفعيل تحليلات التقدم الخاصة بك.",
      descActivity: "ستظهر هنا الإنجازات والتفاعلات التي تقوم بها مع موادك الدراسية.",

      btnView: "عرض التفاصيل",
      btnContinue: "استمرار",
      btnCreateNew: "إنشاء جديد",
      btnGenerateNew: "توليد جديد",
      btnStartNew: "محادثة جديدة",

      actionNewChat: "محادثة جديدة",
      actionSummary: "توليد ملخص",
      actionQuiz: "توليد اختبار",
      actionExplain: "شرح موضوع",
      actionFlashcard: "توليد بطاقات",
      actionStudyPlan: "توليد خطة دراسة",
      actionDocs: "المكتبة والمستندات",
      actionAnalytics: "التحليلات والأداء",
      actionHistory: "سجل النشاط",
      actionFavorites: "المفضلة والمميزة",
    },
  }[language];

  const formatRelativeTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

      if (diffMins < 1) return language === "en" ? "Just now" : "الآن";
      if (diffMins < 60) return language === "en" ? `${diffMins}m ago` : `منذ ${diffMins} دقيقة`;
      if (diffHours < 24) return language === "en" ? `${diffHours}h ago` : `منذ ${diffHours} ساعة`;
      return date.toLocaleDateString(language === "en" ? "en-US" : "ar-EG", {
        month: "short",
        day: "numeric",
      });
    } catch {
      return "";
    }
  };

  const getQuickActions = () => [
    { label: labels.actionNewChat, icon: MessageSquare, view: "chat" as View, color: "from-blue-500/10 to-blue-600/10 hover:to-blue-600/20 text-blue-600 dark:text-blue-400 border-blue-200/50 dark:border-blue-900/30" },
    { label: labels.actionSummary, icon: FileText, view: "summaries" as View, color: "from-amber-500/10 to-amber-600/10 hover:to-amber-600/20 text-amber-650 dark:text-amber-400 border-amber-200/50 dark:border-amber-900/30" },
    { label: labels.actionQuiz, icon: HelpCircle, view: "quizzes" as View, color: "from-emerald-500/10 to-emerald-600/10 hover:to-emerald-600/20 text-emerald-600 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-900/30" },
    { label: labels.actionExplain, icon: Sparkles, view: "ai-explain" as View, color: "from-purple-500/10 to-purple-600/10 hover:to-purple-600/20 text-purple-600 dark:text-purple-400 border-purple-200/50 dark:border-purple-900/30" },
    { label: labels.actionFlashcard, icon: Brain, view: "flashcards" as View, color: "from-rose-500/10 to-rose-600/10 hover:to-rose-600/20 text-rose-600 dark:text-rose-400 border-rose-200/50 dark:border-rose-900/30" },
    { label: labels.actionStudyPlan, icon: Calendar, view: "study-plans" as View, color: "from-indigo-500/10 to-indigo-600/10 hover:to-indigo-600/20 text-indigo-600 dark:text-indigo-400 border-indigo-200/50 dark:border-indigo-900/30" },
    { label: labels.actionDocs, icon: BookOpen, view: "documents" as any, color: "from-cyan-500/10 to-cyan-600/10 hover:to-cyan-600/20 text-cyan-600 dark:text-cyan-400 border-cyan-200/50 dark:border-cyan-900/30" },
    { label: labels.actionAnalytics, icon: BarChart3, view: "analytics" as any, color: "from-teal-500/10 to-teal-600/10 hover:to-teal-600/20 text-teal-600 dark:text-teal-400 border-teal-200/50 dark:border-teal-900/30" },
    { label: labels.actionHistory, icon: History, view: "history" as any, color: "from-slate-500/10 to-slate-600/10 hover:to-slate-600/20 text-slate-600 dark:text-slate-400 border-slate-200/50 dark:border-slate-900/30" },
    { label: labels.actionFavorites, icon: Heart, view: "favorites" as any, color: "from-pink-500/10 to-pink-600/10 hover:to-pink-600/20 text-pink-600 dark:text-pink-400 border-pink-200/50 dark:border-pink-900/30" }
  ];

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Welcome Academic Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200/55 dark:border-slate-800/40 pb-6">
        <div>
          <h1 className="font-display font-black text-2.5xl sm:text-3xl text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <GraduationCap className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
            {labels.welcomeTitle}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 font-medium max-w-2xl leading-relaxed">
            {labels.welcomeSubtitle}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 text-xs font-bold text-indigo-650 dark:text-indigo-400">
          <Sparkles className="w-4 h-4 animate-pulse" />
          <span>{language === "en" ? "StudyGen AI Core v2.0 (Active)" : "محرك ستادي جين النشط v2.0"}</span>
        </div>
      </div>

      {/* Modern Horizontal Quick Actions */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold font-display uppercase tracking-widest text-slate-400 dark:text-slate-500">
          {labels.quickActions}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {getQuickActions().map((action, i) => {
            const IconComponent = action.icon;
            return (
              <button
                key={i}
                onClick={() => setActiveView(action.view)}
                className={`p-3.5 rounded-2xl bg-gradient-to-br ${action.color} border flex flex-col items-center justify-center text-center gap-2 transition-all duration-200 hover:scale-[1.03] shadow-xs hover:shadow-md cursor-pointer`}
              >
                <IconComponent className="w-5 h-5" />
                <span className="text-[11px] font-bold tracking-tight">{action.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Top section: Learning Performance Analytics & Milestones */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Learning Progress Cards */}
        <div className="lg:col-span-7 glass-panel p-6 rounded-3xl border border-slate-200/55 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/40 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/60 pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-indigo-550 dark:text-indigo-400" />
                <h3 className="font-display font-black text-sm text-slate-800 dark:text-slate-200">
                  {labels.learningProgress}
                </h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 font-bold">
                REAL-TIME ANALYTICS
              </span>
            </div>

            {!hasAnyProgress ? (
              <div className="py-10 flex flex-col items-center justify-center text-center space-y-3">
                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800/50 flex items-center justify-center text-slate-450">
                  <TrendingUp className="w-5 h-5 text-indigo-500" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {labels.emptyProgress}
                  </p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed max-w-[280px]">
                    {labels.descProgress}
                  </p>
                </div>
                <button
                  onClick={() => setActiveView("quizzes")}
                  className="px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/40 text-indigo-650 dark:text-indigo-400 text-xs font-bold transition-colors cursor-pointer"
                >
                  {language === "en" ? "Take a Quiz" : "ابدأ اختباراً"}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {/* Score accuracy */}
                <div className="p-3.5 rounded-2xl bg-slate-50/50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800/40 space-y-2">
                  <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    {language === "en" ? "Average Quiz Accuracy" : "متوسط دقة الامتحانات"}
                  </p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-extrabold text-slate-850 dark:text-white">
                      {quizAccuracy}%
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      ({totalQuizzesWithScore.length})
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${quizAccuracy}%` }}
                    />
                  </div>
                </div>

                {/* Study Items Summary */}
                <div className="p-3.5 rounded-2xl bg-slate-50/50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800/40 space-y-2">
                  <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    {language === "en" ? "AI Artifacts Created" : "عناصر الذكاء الاصطناعي"}
                  </p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-extrabold text-slate-850 dark:text-white">
                      {totalConversations + totalSummaries + totalExplanations + quizzes.length}
                    </span>
                  </div>
                  <p className="text-[9px] text-slate-400 font-medium">
                    {totalConversations} Chats • {totalSummaries} Summaries
                  </p>
                </div>

                {/* Spaced deck cards */}
                <div className="p-3.5 rounded-2xl bg-slate-50/50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800/40 space-y-2 col-span-2 sm:col-span-1">
                  <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    {language === "en" ? "Flashcards & Schedules" : "جدولة المذاكرة والبطاقات"}
                  </p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-extrabold text-slate-850 dark:text-white">
                      {totalFlashcards}
                    </span>
                    <span className="text-[10px] text-slate-400">cards</span>
                  </div>
                  <p className="text-[9px] text-slate-400 font-medium">
                    {totalActivePlans} Custom study tracks active
                  </p>
                </div>
              </div>
            )}
          </div>

          {hasAnyProgress && (
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-850 flex items-center justify-between text-xs font-semibold text-slate-500">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-indigo-500" />
                {language === "en" ? "Active Study Loop Synchronized" : "حلقة الدراسة النشطة متزامنة"}
              </span>
              <button
                onClick={() => setActiveView("analytics" as any)}
                className="text-indigo-650 dark:text-indigo-400 hover:underline flex items-center gap-1 text-[11px] font-bold"
              >
                <span>{language === "en" ? "Detailed Reports" : "التقارير المفصلة"}</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>

        {/* Recent Activity Timeline */}
        <div className="lg:col-span-5 glass-panel p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800/45 bg-white/30 dark:bg-slate-900/30 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
              <Activity className="w-4.5 h-4.5 text-indigo-500 animate-pulse" />
              <h3 className="font-display font-black text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                {labels.recentActivity}
              </h3>
            </div>

            {sortedActivities.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-2">
                <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center text-slate-400">
                  <Activity className="w-4 h-4 text-indigo-500" />
                </div>
                <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200">
                  {labels.emptyActivity}
                </p>
              </div>
            ) : (
              <div className="space-y-3.5 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                {sortedActivities.map((act) => (
                  <div key={act.id} className="flex items-start gap-2.5 text-xs">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-1.5" />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-800 dark:text-slate-200 truncate leading-snug">
                        {act.title}
                      </p>
                      <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
                        {formatRelativeTime(act.timestamp)} • {act.type.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bento Grid layout for Recent Module items */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* 1. Recent Documents Library Card */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/45 bg-white/30 dark:bg-slate-900/30 flex flex-col justify-between h-85 shadow-sm hover:shadow-md transition-shadow duration-350">
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5 justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4.5 h-4.5 text-indigo-500" />
                <h3 className="font-display font-black text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  {labels.recentDocs}
                </h3>
              </div>
              <span className="text-[10px] font-mono font-bold bg-indigo-50/60 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded">
                {documents.length}
              </span>
            </div>

            {documents.length === 0 ? (
              <div className="py-10 flex flex-col items-center justify-center text-center space-y-2">
                <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center text-slate-400">
                  <File className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{labels.emptyDocs}</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 max-w-[200px] leading-relaxed">{labels.descDocs}</p>
              </div>
            ) : (
              <div className="space-y-1.5 overflow-y-auto max-h-[170px] pr-1 custom-scrollbar">
                {documents.slice(0, 5).map((doc) => (
                  <div
                    key={doc.id}
                    className="p-2 rounded-xl bg-slate-50/40 dark:bg-slate-850/30 hover:bg-slate-100/40 dark:hover:bg-slate-800/30 border border-slate-100/30 dark:border-slate-800/20 flex items-center justify-between gap-2.5 group transition-all duration-150 cursor-pointer"
                    onClick={() => setActiveView("documents" as any)}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <File className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate leading-snug">
                          {doc.name}
                        </p>
                        <p className="text-[9px] text-slate-450 dark:text-slate-500 font-mono">
                          {doc.size} • {formatRelativeTime(doc.uploadedAt)}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteDocument(doc.id); }}
                      className="text-slate-400 hover:text-rose-500 p-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => setActiveView("documents" as any)}
            className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-150 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-250 text-xs font-bold tracking-tight transition-all flex items-center justify-center gap-1 cursor-pointer"
          >
            <span>{labels.btnView}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 2. Recent AI Chats Card */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/45 bg-white/30 dark:bg-slate-900/30 flex flex-col justify-between h-85 shadow-sm hover:shadow-md transition-shadow duration-350">
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5 justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4.5 h-4.5 text-blue-500" />
                <h3 className="font-display font-black text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  {labels.recentChats}
                </h3>
              </div>
              <span className="text-[10px] font-mono font-bold bg-blue-50/60 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 px-1.5 py-0.5 rounded">
                {chatSessions.length}
              </span>
            </div>

            {chatSessions.length === 0 ? (
              <div className="py-10 flex flex-col items-center justify-center text-center space-y-2">
                <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center text-slate-400">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{labels.emptyChats}</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 max-w-[200px] leading-relaxed">{labels.descChats}</p>
              </div>
            ) : (
              <div className="space-y-1.5 overflow-y-auto max-h-[170px] pr-1 custom-scrollbar">
                {chatSessions.slice(0, 5).map((chat) => (
                  <div
                    key={chat.id}
                    className="p-2 rounded-xl bg-slate-50/40 dark:bg-slate-850/30 hover:bg-slate-100/40 dark:hover:bg-slate-800/30 border border-slate-100/30 dark:border-slate-800/20 flex items-center justify-between gap-2.5 group transition-all duration-150 cursor-pointer"
                    onClick={() => { setActiveChatSessionId(chat.id); setActiveView("chat"); }}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <MessageSquare className="w-3.5 h-3.5 text-slate-450 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate leading-snug">
                          {chat.title}
                        </p>
                        <p className="text-[9px] text-slate-450 dark:text-slate-500 font-mono">
                          {chat.messages.length} messages • {formatRelativeTime(chat.createdAt)}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteChatSession(chat.id); }}
                      className="text-slate-400 hover:text-rose-500 p-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => { setActiveChatSessionId(null); setActiveView("chat"); }}
              className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-550 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white text-xs font-bold transition-all cursor-pointer"
            >
              {labels.btnStartNew}
            </button>
          </div>
        </div>

        {/* 3. Recent Smart Summaries Card */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/45 bg-white/30 dark:bg-slate-900/30 flex flex-col justify-between h-85 shadow-sm hover:shadow-md transition-shadow duration-350">
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5 justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4.5 h-4.5 text-amber-500" />
                <h3 className="font-display font-black text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  {labels.recentSummaries}
                </h3>
              </div>
              <span className="text-[10px] font-mono font-bold bg-amber-50/60 dark:bg-amber-950/40 text-amber-650 dark:text-amber-400 px-1.5 py-0.5 rounded">
                {summaries.length}
              </span>
            </div>

            {summaries.length === 0 ? (
              <div className="py-10 flex flex-col items-center justify-center text-center space-y-2">
                <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center text-slate-400">
                  <FileText className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{labels.emptySummaries}</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 max-w-[200px] leading-relaxed">{labels.descSummaries}</p>
              </div>
            ) : (
              <div className="space-y-1.5 overflow-y-auto max-h-[170px] pr-1 custom-scrollbar">
                {summaries.slice(0, 5).map((sum) => (
                  <div
                    key={sum.id}
                    className="p-2 rounded-xl bg-slate-50/40 dark:bg-slate-850/30 hover:bg-slate-100/40 dark:hover:bg-slate-800/30 border border-slate-100/30 dark:border-slate-800/20 flex items-center justify-between gap-2.5 group transition-all duration-150 cursor-pointer"
                    onClick={() => setActiveView("summaries")}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-3.5 h-3.5 text-slate-450 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate leading-snug">
                          {sum.title}
                        </p>
                        <p className="text-[9px] text-slate-450 dark:text-slate-500 font-mono">
                          {sum.length.toUpperCase()} • {formatRelativeTime(sum.createdAt)}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteSummary(sum.id); }}
                      className="text-slate-400 hover:text-rose-500 p-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => setActiveView("summaries")}
            className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 dark:bg-amber-600 dark:hover:bg-amber-550 text-white text-xs font-bold tracking-tight transition-all flex items-center justify-center gap-1 cursor-pointer"
          >
            <span>{labels.btnCreateNew}</span>
          </button>
        </div>

        {/* 4. Recent Practice Quizzes Card */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/45 bg-white/30 dark:bg-slate-900/30 flex flex-col justify-between h-85 shadow-sm hover:shadow-md transition-shadow duration-350">
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5 justify-between">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4.5 h-4.5 text-emerald-500" />
                <h3 className="font-display font-black text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  {labels.recentQuizzes}
                </h3>
              </div>
              <span className="text-[10px] font-mono font-bold bg-emerald-50/60 dark:bg-emerald-950/40 text-emerald-650 dark:text-emerald-400 px-1.5 py-0.5 rounded">
                {quizzes.length}
              </span>
            </div>

            {quizzes.length === 0 ? (
              <div className="py-10 flex flex-col items-center justify-center text-center space-y-2">
                <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center text-slate-400">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{labels.emptyQuizzes}</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 max-w-[200px] leading-relaxed">{labels.descQuizzes}</p>
              </div>
            ) : (
              <div className="space-y-1.5 overflow-y-auto max-h-[170px] pr-1 custom-scrollbar">
                {quizzes.slice(0, 5).map((quiz) => (
                  <div
                    key={quiz.id}
                    className="p-2 rounded-xl bg-slate-50/40 dark:bg-slate-850/30 hover:bg-slate-100/40 dark:hover:bg-slate-800/30 border border-slate-100/30 dark:border-slate-800/20 flex items-center justify-between gap-2.5 group transition-all duration-150 cursor-pointer"
                    onClick={() => setActiveView("quizzes")}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <HelpCircle className="w-3.5 h-3.5 text-slate-450 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate leading-snug">
                          {quiz.title}
                        </p>
                        <p className="text-[9px] text-slate-450 dark:text-slate-500 font-mono">
                          {quiz.questions.length} questions • Score: {quiz.score ? `${quiz.score.correct}/${quiz.score.total}` : "Unattempted"}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteQuiz(quiz.id); }}
                      className="text-slate-400 hover:text-rose-500 p-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => setActiveView("quizzes")}
            className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-450 dark:bg-emerald-600 dark:hover:bg-emerald-550 text-white text-xs font-bold tracking-tight transition-all flex items-center justify-center gap-1 cursor-pointer"
          >
            <span>{labels.btnGenerateNew}</span>
          </button>
        </div>

        {/* 5. Recent Flashcard Decks Card */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/45 bg-white/30 dark:bg-slate-900/30 flex flex-col justify-between h-85 shadow-sm hover:shadow-md transition-shadow duration-350">
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5 justify-between">
              <div className="flex items-center gap-2">
                <Brain className="w-4.5 h-4.5 text-rose-500" />
                <h3 className="font-display font-black text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  {labels.recentFlashcards}
                </h3>
              </div>
              <span className="text-[10px] font-mono font-bold bg-rose-50/60 dark:bg-rose-950/40 text-rose-650 dark:text-rose-400 px-1.5 py-0.5 rounded">
                {flashcardDecks.length}
              </span>
            </div>

            {flashcardDecks.length === 0 ? (
              <div className="py-10 flex flex-col items-center justify-center text-center space-y-2">
                <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center text-slate-400">
                  <Brain className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{labels.emptyFlashcards}</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 max-w-[200px] leading-relaxed">{labels.descFlashcards}</p>
              </div>
            ) : (
              <div className="space-y-1.5 overflow-y-auto max-h-[170px] pr-1 custom-scrollbar">
                {flashcardDecks.slice(0, 5).map((deck) => (
                  <div
                    key={deck.id}
                    className="p-2 rounded-xl bg-slate-50/40 dark:bg-slate-850/30 hover:bg-slate-100/40 dark:hover:bg-slate-800/30 border border-slate-100/30 dark:border-slate-800/20 flex items-center justify-between gap-2.5 group transition-all duration-150 cursor-pointer"
                    onClick={() => setActiveView("flashcards")}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Brain className="w-3.5 h-3.5 text-slate-450 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate leading-snug">
                          {deck.title}
                        </p>
                        <p className="text-[9px] text-slate-450 dark:text-slate-500 font-mono">
                          {deck.cards.length} cards • Mastery: {deck.averageMastery}%
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteFlashcardDeck(deck.id); }}
                      className="text-slate-400 hover:text-rose-500 p-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => setActiveView("flashcards")}
            className="w-full py-2.5 rounded-xl bg-rose-500 hover:bg-rose-450 dark:bg-rose-600 dark:hover:bg-rose-550 text-white text-xs font-bold tracking-tight transition-all flex items-center justify-center gap-1 cursor-pointer"
          >
            <span>{labels.btnCreateNew}</span>
          </button>
        </div>

        {/* 6. Recent Study Plans Card */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/45 bg-white/30 dark:bg-slate-900/30 flex flex-col justify-between h-85 shadow-sm hover:shadow-md transition-shadow duration-350">
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5 justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-4.5 h-4.5 text-indigo-500" />
                <h3 className="font-display font-black text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  {labels.recentPlans}
                </h3>
              </div>
              <span className="text-[10px] font-mono font-bold bg-indigo-50/60 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 px-1.5 py-0.5 rounded">
                {studyPlans.length}
              </span>
            </div>

            {studyPlans.length === 0 ? (
              <div className="py-10 flex flex-col items-center justify-center text-center space-y-2">
                <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center text-slate-440">
                  <Calendar className="w-4 h-4 text-indigo-500" />
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{labels.emptyPlans}</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 max-w-[200px] leading-relaxed">{labels.descPlans}</p>
              </div>
            ) : (
              <div className="space-y-1.5 overflow-y-auto max-h-[170px] pr-1 custom-scrollbar">
                {studyPlans.slice(0, 5).map((plan) => (
                  <div
                    key={plan.id}
                    className="p-2 rounded-xl bg-slate-50/40 dark:bg-slate-850/30 hover:bg-slate-100/40 dark:hover:bg-slate-800/30 border border-slate-100/30 dark:border-slate-800/20 flex items-center justify-between gap-2.5 group transition-all duration-150 cursor-pointer"
                    onClick={() => setActiveView("study-plans")}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Calendar className="w-3.5 h-3.5 text-slate-450 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate leading-snug">
                          {plan.topic}
                        </p>
                        <p className="text-[9px] text-slate-450 dark:text-slate-500 font-mono">
                          {plan.timeline} • Progress: {plan.progress || 0}%
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteStudyPlan(plan.id); }}
                      className="text-slate-400 hover:text-rose-500 p-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => setActiveView("study-plans")}
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-550 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white text-xs font-bold tracking-tight transition-all flex items-center justify-center gap-1 cursor-pointer"
          >
            <span>{labels.btnCreateNew}</span>
          </button>
        </div>

        {/* 7. Recent AI Explanations Card */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/45 bg-white/30 dark:bg-slate-900/30 flex flex-col justify-between h-85 shadow-sm hover:shadow-md transition-shadow duration-350">
          <div className="space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5 justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4.5 h-4.5 text-purple-500" />
                <h3 className="font-display font-black text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  {labels.recentExplanations}
                </h3>
              </div>
              <span className="text-[10px] font-mono font-bold bg-purple-50/60 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 px-1.5 py-0.5 rounded">
                {explanations.length}
              </span>
            </div>

            {explanations.length === 0 ? (
              <div className="py-10 flex flex-col items-center justify-center text-center space-y-2">
                <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center text-slate-400">
                  <Sparkles className="w-4 h-4 text-purple-500" />
                </div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{labels.emptyExplanations}</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 max-w-[200px] leading-relaxed">{labels.descExplanations}</p>
              </div>
            ) : (
              <div className="space-y-1.5 overflow-y-auto max-h-[170px] pr-1 custom-scrollbar">
                {explanations.slice(0, 5).map((exp) => (
                  <div
                    key={exp.id}
                    className="p-2 rounded-xl bg-slate-50/40 dark:bg-slate-850/30 hover:bg-slate-100/40 dark:hover:bg-slate-800/30 border border-slate-100/30 dark:border-slate-800/20 flex items-center justify-between gap-2.5 group transition-all duration-150 cursor-pointer"
                    onClick={() => setActiveView("ai-explain")}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Sparkles className="w-3.5 h-3.5 text-slate-450 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate leading-snug">
                          {exp.title}
                        </p>
                        <p className="text-[9px] text-slate-450 dark:text-slate-500 font-mono">
                          {exp.difficulty.toUpperCase()} • {formatRelativeTime(exp.createdAt)}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteExplanation && deleteExplanation(exp.id); }}
                      className="text-slate-400 hover:text-rose-500 p-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => setActiveView("ai-explain")}
            className="w-full py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 dark:bg-purple-600 dark:hover:bg-purple-550 text-white text-xs font-bold tracking-tight transition-all flex items-center justify-center gap-1 cursor-pointer"
          >
            <span>{labels.btnCreateNew}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
