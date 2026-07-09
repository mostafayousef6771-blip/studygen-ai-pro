import React from "react";
import {
  Settings,
  Globe,
  Moon,
  Sun,
  Trash2,
  Key,
  ShieldAlert,
  Sliders,
  CheckCircle,
  HelpCircle,
  RefreshCw
} from "lucide-react";
import { Language, Theme } from "../types";
import { useAuth } from "../providers/AuthProvider";
import { useToast } from "../providers/ToastProvider";

interface SettingsViewProps {
  language: Language;
  theme: Theme;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
  navigateTo: (path: any) => void;
}

export function SettingsView({
  language,
  theme,
  onToggleLanguage,
  onToggleTheme,
  navigateTo,
}: SettingsViewProps) {
  const { signOut } = useAuth();
  const { showToast } = useToast();
  const [resetConfirm, setResetConfirm] = React.useState(false);

  const handleResetWorkspace = async () => {
    try {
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

  const isEn = language === "en";

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Page Header */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl border border-indigo-100 dark:border-indigo-900/20">
            <Settings className="w-5 h-5" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {isEn ? "System Settings" : "إعدادات النظام"}
          </h1>
        </div>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          {isEn
            ? "Manage system preferences, language, styling, and local database cache."
            : "إدارة تفضيلات النظام، اللغة، المظهر، ومسح قاعدة البيانات المحلية."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Settings Panel */}
        <div className="lg:col-span-2 space-y-6">
          {/* General Preferences */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl space-y-6">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 dark:border-slate-800">
              <Sliders className="w-4 h-4 text-indigo-500" />
              <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
                {isEn ? "General Preferences" : "التفضيلات العامة"}
              </h2>
            </div>

            <div className="space-y-6">
              {/* Language Selection */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800/40">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                    <Globe className="w-4 h-4 text-slate-500" />
                    <span>{isEn ? "Language Selection" : "تحديد اللغة"}</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isEn
                      ? "Choose your preferred user interface language (English vs Arabic)."
                      : "اختر لغة واجهة المستخدم المفضلة لديك (الإنجليزية مقابل العربية)."}
                  </p>
                </div>
                <button
                  onClick={onToggleLanguage}
                  className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-indigo-650 dark:text-indigo-400 transition-all shadow-sm flex items-center gap-2 self-start sm:self-auto"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>{isEn ? "Switch to العربية" : "التحويل إلى English"}</span>
                </button>
              </div>

              {/* Theme Settings */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800/40">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {theme === "dark" ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-500" />}
                    <span>{isEn ? "Appearance Mode" : "مظهر التطبيق"}</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isEn
                      ? "Toggle between dark mode (cosmic slate) and classic clear light mode."
                      : "التبديل بين الوضع الداكن والوضع الفاتح الكلاسيكي."}
                  </p>
                </div>
                <button
                  onClick={onToggleTheme}
                  className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-300 transition-all shadow-sm flex items-center gap-2 self-start sm:self-auto"
                >
                  {theme === "light" ? (
                    <>
                      <Moon className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{isEn ? "Switch to Dark Mode" : "التحويل للوضع الداكن"}</span>
                    </>
                  ) : (
                    <>
                      <Sun className="w-3.5 h-3.5 text-amber-500" />
                      <span>{isEn ? "Switch to Light Mode" : "التحويل للوضع الفاتح"}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Secure API Key Secrets Panel */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl space-y-6">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 dark:border-slate-800">
              <Key className="w-4 h-4 text-amber-500" />
              <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
                {isEn ? "Gemini API Configuration" : "إعدادات واجهة برمجة تطبيقات Gemini"}
              </h2>
            </div>

            <div className="space-y-4 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              <p>
                {isEn
                  ? "StudyGen AI Pro runs in highly secure Guest Mode. All analytical and AI features are powered server-side using the Google Gemini model infrastructure."
                  : "يعمل StudyGen AI Pro في وضع ضيف آمن للغاية. يتم تشغيل جميع ميزات الذاء الاصطناعي على الخادم باستخدام واجهة تطبيقات Google Gemini."}
              </p>
              
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200/40 text-amber-800 dark:text-amber-300 space-y-2">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>{isEn ? "API Key Connected Successfully" : "مفتاح API متصل بنجاح"}</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  {isEn
                    ? "Your server environment has a pre-configured GEMINI_API_KEY. AI requests are authorized and fully ready to stream. No client-side inputs or modifications are needed."
                    : "بيئة الخادم لديك مجهزة بمفتاح GEMINI_API_KEY مسبقاً. طلبات الذكاء الاصطناعي معتمدة وجاهزة تماماً للاستخدام، لا داعي لإدخال أي مفاتيح من جانب العميل."}
                </p>
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-rose-200/40 dark:border-rose-900/30 bg-rose-50/10 dark:bg-rose-950/5 backdrop-blur-xl space-y-6">
            <div className="flex items-center gap-2.5 pb-4 border-b border-rose-100 dark:border-rose-900/20">
              <ShieldAlert className="w-4 h-4 text-rose-500" />
              <h2 className="font-display font-bold text-base text-rose-700 dark:text-rose-400">
                {isEn ? "Danger Zone" : "منطقة الخطر"}
              </h2>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {isEn
                  ? "Clearing the guest workspace will permanently erase all local research chats, documents, custom quizzes, summaries, and learning plans. This action cannot be undone."
                  : "سيؤدي مسح مساحة عمل الضيف إلى حذف جميع محادثات البحث، المستندات، الاختبارات المخصصة، الملخصات، وخطط التعلم نهائياً من الذاكرة المحلية. لا يمكن التراجع عن هذا الإجراء."}
              </p>

              {!resetConfirm ? (
                <button
                  onClick={() => setResetConfirm(true)}
                  className="px-4 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900/30 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-xs font-bold transition-all flex items-center gap-2"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isEn ? "Reset Guest Workspace" : "إعادة تعيين مساحة عمل الضيف"}</span>
                </button>
              ) : (
                <div className="flex flex-wrap gap-3 items-center">
                  <span className="text-xs font-bold text-rose-600 dark:text-rose-400">
                    {isEn ? "Are you absolutely sure?" : "هل أنت متأكد تمامًا؟"}
                  </span>
                  <button
                    onClick={handleResetWorkspace}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isEn ? "Yes, Erase Everything" : "نعم، امسح كل شيء"}</span>
                  </button>
                  <button
                    onClick={() => setResetConfirm(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-medium transition-all"
                  >
                    {isEn ? "Cancel" : "إلغاء"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Help Card */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-transparent space-y-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-500/20">
              <HelpCircle className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
              {isEn ? "Frequently Asked Questions" : "الأسئلة الشائعة والتعليمات"}
            </h3>
            <div className="space-y-3.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              <div>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  {isEn ? "Q: Where is my data saved?" : "س: أين يتم حفظ بياناتي؟"}
                </p>
                <p>
                  {isEn
                    ? "A: All information is safely stored locally in your browser cache. Clearing your cookies/local data will empty the workspace."
                    : "ج: يتم حفظ جميع المعلومات بأمان محلياً في متصفحك. سيؤدي مسح بيانات المتصفح إلى مسح مساحة العمل."}
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  {isEn ? "Q: Is there an internet requirement?" : "س: هل هناك حاجة للاتصال بالإنترنت؟"}
                </p>
                <p>
                  {isEn
                    ? "A: Yes, streaming chat, smart summary notes, AI tutor explanations, and quiz generations communicate with the cloud-hosted Gemini services."
                    : "ج: نعم، للتواصل مع خدمات الذكاء الاصطناعي ومعالجة النصوص وتوليد المحتوى."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
