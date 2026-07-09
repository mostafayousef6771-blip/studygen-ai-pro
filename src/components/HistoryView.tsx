import React, { useState } from "react";
import {
  History,
  Upload,
  MessageSquare,
  FileText,
  Award,
  BookMarked,
  Calendar,
  Search,
  Trash2,
  Clock,
  ArrowUpRight,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ActivityItem, Language } from "../types";
import { useToast } from "../providers/ToastProvider";

interface HistoryViewProps {
  activities: ActivityItem[];
  language: Language;
  navigateTo: (path: any) => void;
  deleteActivity: (id: string) => void;
  clearAllActivities: () => void;
}

export function HistoryView({
  activities,
  language,
  navigateTo,
  deleteActivity,
  clearAllActivities,
}: HistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "upload" | "chat" | "summary" | "quiz" | "flashcard" | "studyplan">("all");
  const [activityToDelete, setActivityToDelete] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const { showToast } = useToast();
  const isEn = language === "en";

  const sortedActivities = [...activities].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const filteredActivities = sortedActivities.filter((act) => {
    const matchesSearch = act.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === "all" || act.type === filterType;
    return matchesSearch && matchesFilter;
  });

  const getActivityIconAndColor = (type: string) => {
    switch (type) {
      case "upload":
        return {
          icon: Upload,
          bg: "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-900/20",
          label: isEn ? "File Upload" : "رفع ملف",
          route: "documents"
        };
      case "chat":
        return {
          icon: MessageSquare,
          bg: "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/20",
          label: isEn ? "AI Chat" : "محادثة ذكاء اصطناعي",
          route: "chat"
        };
      case "summary":
        return {
          icon: FileText,
          bg: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/20",
          label: isEn ? "Summary Notes" : "ملخصات ذكية",
          route: "summaries"
        };
      case "quiz":
        return {
          icon: Award,
          bg: "bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 border-purple-100 dark:border-purple-900/20",
          label: isEn ? "Quiz Generator" : "اختبار مولد",
          route: "quizzes"
        };
      case "flashcard":
        return {
          icon: BookMarked,
          bg: "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-900/20",
          label: isEn ? "Flashcards Deck" : "مجموعات بطاقات",
          route: "flashcards"
        };
      case "studyplan":
        return {
          icon: Calendar,
          bg: "bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-900/20",
          label: isEn ? "Study Planner" : "مخطط دراسي",
          route: "study-planner"
        };
      default:
        return {
          icon: Sparkles,
          bg: "bg-slate-50 dark:bg-slate-950/45 text-slate-600 dark:text-slate-400 border-slate-100 dark:border-slate-900/20",
          label: isEn ? "Academic Action" : "إجراء أكاديمي",
          route: "dashboard"
        };
    }
  };

  const formatDate = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      if (isNaN(date.getTime())) return isoStr;
      
      const timeStr = date.toLocaleTimeString(isEn ? "en-US" : "ar-EG", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });

      const dayStr = date.toLocaleDateString(isEn ? "en-US" : "ar-EG", {
        month: "short",
        day: "numeric",
        year: "numeric"
      });

      return `${dayStr} ${isEn ? "at" : "في"} ${timeStr}`;
    } catch {
      return isoStr;
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 rounded-xl border border-indigo-100 dark:border-indigo-900/20">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {isEn ? "Recent Activity Log" : "سجل النشاط الأخير"}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              {isEn
                ? "Track your chronological learning events, file processing status, and smart review triggers."
                : "تتبع أحداث التعلم التاريخية، وحالة معالجة الملفات، ومحفزات المراجعة الذكية."}
            </p>
          </div>
        </div>

        {/* Clear All History Button */}
        {activities.length > 0 && (
          <button
            onClick={() => setShowClearConfirm(true)}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-red-650 hover:text-red-700 bg-red-50 dark:bg-red-950/20 hover:bg-red-100/60 dark:hover:bg-red-950/40 border border-red-100/60 dark:border-red-900/30 transition-all shadow-xs shrink-0 self-start sm:self-auto cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>{isEn ? "Clear All History" : "مسح السجل بالكامل"}</span>
          </button>
        )}
      </div>

      {/* Main Content Area */}
      {activities.length === 0 ? (
        /* Empty State Illustration */
        <div className="min-h-[50vh] flex flex-col items-center justify-center text-center p-8 bg-white dark:bg-slate-900/30 rounded-3xl border border-slate-150 dark:border-slate-850 shadow-xs max-w-2xl mx-auto my-6 animate-fade-in">
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full blur-2xl w-24 h-24 -translate-x-1/2 -translate-y-1/2 left-1/2 top-1/2" />
            <div className="relative flex items-center justify-center w-20 h-20 rounded-3xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100/60 dark:border-indigo-900/30 shadow-sm text-indigo-650 dark:text-indigo-400">
              <History className="w-10 h-10 animate-pulse" />
            </div>
            <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white text-[10px] font-black shadow-md border-2 border-white dark:border-slate-950">
              ✓
            </div>
          </div>
          <h3 className="font-display font-black text-xl text-slate-900 dark:text-white tracking-tight">
            {isEn ? "No recent activity yet." : "لا يوجد نشاط حديث بعد."}
          </h3>
          <p className="text-slate-500 dark:text-slate-400 text-xs max-w-md mt-2 leading-relaxed">
            {isEn
              ? "All actions like uploading a file, starting a chat, or generating a quiz are recorded here dynamically once you begin studying."
              : "جميع الإجراءات مثل رفع ملف، بدء محادثة، أو إنشاء اختبار سيتم تسجيلها وتتبعها هنا تلقائياً بمجرد بدء الدراسة."}
          </p>
        </div>
      ) : (
        <>
          {/* Controls Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-white/40 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/50 backdrop-blur-xl">
            {/* Filters */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(["all", "upload", "chat", "summary", "quiz", "flashcard", "studyplan"] as const).map((type) => {
                const labelMap = {
                  all: isEn ? "All" : "الكل",
                  upload: isEn ? "Uploads" : "الرفوعات",
                  chat: isEn ? "Chats" : "المحادثات",
                  summary: isEn ? "Summaries" : "الملخصات",
                  quiz: isEn ? "Quizzes" : "الاختبارات",
                  flashcard: isEn ? "Flashcards" : "البطاقات",
                  studyplan: isEn ? "Plans" : "الخطط",
                };
                const isActive = filterType === type;
                return (
                  <button
                    key={type}
                    onClick={() => setFilterType(type)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all border ${
                      isActive
                        ? "bg-slate-900 border-slate-900 text-white dark:bg-white dark:border-white dark:text-slate-950"
                        : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {labelMap[type]}
                  </button>
                );
              })}
            </div>

            {/* Search */}
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-450 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isEn ? "Search history log..." : "البحث في السجل..."}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-250 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 backdrop-blur-md outline-none focus:ring-2 focus:ring-indigo-500/50 dark:text-white transition-all placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* Activity Timeline */}
          {filteredActivities.length === 0 ? (
            <div className="min-h-[40vh] flex flex-col items-center justify-center text-center p-8 bg-slate-50/50 dark:bg-slate-900/20 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
              <History className="w-10 h-10 text-slate-350 dark:text-slate-700 mb-3 animate-pulse" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {isEn ? "No Activities Found" : "لا توجد نشاطات مسجلة"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mt-1">
                {isEn
                  ? "No activity logs match your search or filter configuration."
                  : "لا توجد سجلات أنشطة تطابق بحثك أو تصنيفك المحدد."}
              </p>
            </div>
          ) : (
            <div className="relative border-l border-slate-200/80 dark:border-slate-800 ml-4 pl-6 space-y-6">
              {filteredActivities.map((act) => {
                const config = getActivityIconAndColor(act.type);
                const IconComp = config.icon;

                return (
                  <div key={act.id} className="relative group">
                    {/* Visual Timeline Node */}
                    <span className={`absolute -left-[35px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white dark:border-slate-950 ${
                      act.type === "upload" ? "bg-blue-500" :
                      act.type === "chat" ? "bg-indigo-500" :
                      act.type === "summary" ? "bg-emerald-500" :
                      act.type === "quiz" ? "bg-purple-500" :
                      act.type === "flashcard" ? "bg-amber-500" : "bg-rose-500"
                    }`} />

                    {/* Card */}
                    <div className="glass-panel p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white/30 dark:bg-slate-900/30 hover:bg-white/60 dark:hover:bg-slate-900/50 transition-all flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-sm">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg border flex items-center justify-center shrink-0 ${config.bg}`}>
                          <IconComp className="w-4 h-4" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-snug">
                            {act.title}
                          </p>
                          <div className="flex items-center gap-2 text-[10px] text-slate-450 dark:text-slate-500">
                            <span className="font-semibold uppercase tracking-wider text-[9px] px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">
                              {config.label}
                            </span>
                            <div className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              <span>{formatDate(act.timestamp)}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Action Triggers */}
                      <div className="flex items-center gap-2 self-start sm:self-auto">
                        <button
                          onClick={() => navigateTo(config.route as any)}
                          className="p-1.5 sm:p-2 rounded-xl border border-slate-200/40 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-650 dark:hover:text-indigo-400 transition-all flex items-center gap-1.5 text-[10px] font-black uppercase shadow-xs cursor-pointer"
                        >
                          <span>{isEn ? "Go to workspace" : "انتقال لمساحة العمل"}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                        
                        <button
                          onClick={() => setActivityToDelete(act.id)}
                          className="p-1.5 sm:p-2 rounded-xl border-2 border-red-200/20 dark:border-red-900/25 bg-red-50/50 dark:bg-red-950/20 hover:bg-red-100 dark:hover:bg-red-950/40 text-red-650 dark:text-red-450 transition-all flex items-center justify-center shadow-xs cursor-pointer"
                          title={isEn ? "Delete Activity" : "حذف النشاط"}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Individual Deletion Confirmation Modal */}
      <AnimatePresence>
        {activityToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-150 dark:border-slate-800 p-6 w-full max-w-sm shadow-2xl text-center relative"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 mb-4 border border-red-100 dark:border-red-900/30">
                <Trash2 className="h-6 w-6" />
              </div>
              <h3 className="font-display font-black text-lg text-slate-900 dark:text-white mb-2">
                {isEn ? "Confirm Deletion" : "تأكيد الحذف"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                {isEn
                  ? "Are you sure you want to delete this activity?"
                  : "هل أنت متأكد من أنك تريد حذف هذا النشاط؟"}
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => setActivityToDelete(null)}
                  className="flex-1 px-4 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-350 transition-all cursor-pointer"
                >
                  {isEn ? "Cancel" : "إلغاء"}
                </button>
                <button
                  onClick={() => {
                    deleteActivity(activityToDelete);
                    setActivityToDelete(null);
                    showToast(
                      isEn ? "Activity deleted successfully." : "تم حذف النشاط بنجاح.",
                      "success"
                    );
                  }}
                  className="flex-1 px-4 py-2 text-xs font-bold rounded-xl bg-red-600 hover:bg-red-500 text-white transition-all cursor-pointer shadow-sm shadow-red-500/10"
                >
                  {isEn ? "Delete" : "حذف"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Clear All Confirmation Modal */}
      <AnimatePresence>
        {showClearConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-150 dark:border-slate-800 p-6 w-full max-w-sm shadow-2xl text-center relative"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 mb-4 border border-red-100 dark:border-red-900/30">
                <Trash2 className="h-6 w-6" />
              </div>
              <h3 className="font-display font-black text-lg text-slate-900 dark:text-white mb-2">
                {isEn ? "Clear All History" : "مسح سجل النشاط"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                {isEn
                  ? "Are you sure you want to clear your entire activity log? This cannot be undone."
                  : "هل أنت متأكد من أنك تريد مسح سجل النشاط بأكمله؟ لا يمكن التراجع عن هذا الإجراء."}
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="flex-1 px-4 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-350 transition-all cursor-pointer"
                >
                  {isEn ? "Cancel" : "إلغاء"}
                </button>
                <button
                  onClick={() => {
                    clearAllActivities();
                    setShowClearConfirm(false);
                    showToast(
                      isEn ? "Activity deleted successfully." : "تم مسح جميع سجلات الأنشطة بنجاح.",
                      "success"
                    );
                  }}
                  className="flex-1 px-4 py-2 text-xs font-bold rounded-xl bg-red-600 hover:bg-red-500 text-white transition-all cursor-pointer shadow-sm shadow-red-500/10"
                >
                  {isEn ? "Delete" : "حذف"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
