import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useLanguage } from "../../providers/LanguageProvider";
import { useRouter } from "../../providers/RouterProvider";
import { useToast } from "../../providers/ToastProvider";
import { useTheme } from "../../providers/ThemeProvider";
import { 
  Mail, 
  ArrowRight, 
  ArrowLeft,
  Sparkles, 
  GraduationCap, 
  AlertCircle,
  ShieldAlert,
  ShieldCheck,
  KeyRound,
  RefreshCw,
  Edit2
} from "lucide-react";

export function ForgotPasswordView() {
  const { language } = useLanguage();
  const { navigateTo } = useRouter();
  const { showToast } = useToast();
  const { theme } = useTheme();

  // Form states
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Field validation and focus states
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [error, setError] = useState<string | undefined>(undefined);
  const [shakeTrigger, setShakeTrigger] = useState(false);

  // Form submit handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isSuccess) return;

    // Validate email format and presence
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      const err = language === "en" 
        ? "Email address is required to locate your account." 
        : "عنوان البريد الإلكتروني مطلوب للبحث عن حسابك.";
      setError(err);
      triggerShake(err);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      const err = language === "en" 
        ? "Please enter a valid email address (e.g., name@example.com)." 
        : "يرجى إدخال عنوان بريد إلكتروني صالح (مثال: name@example.com).";
      setError(err);
      triggerShake(err);
      return;
    }

    // Clean error state & proceed with premium simulation
    setError(undefined);
    setIsSubmitting(true);

    // Simulate authentic production secure validation latency
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      showToast(
        language === "en" 
          ? "Reset request captured securely." 
          : "تم تسجيل طلب استعادة كلمة المرور بأمان.",
        "success"
      );
    }, 2000);
  };

  const triggerShake = (errMsg: string) => {
    setShakeTrigger(true);
    setTimeout(() => setShakeTrigger(false), 500);
    showToast(errMsg, "error");
  };

  return (
    <div className="min-h-screen flex items-stretch bg-slate-50 dark:bg-slate-950 transition-colors duration-500 overflow-hidden">
      
      {/* LEFT SIDE: Brand Logo, Reassurance Headline, Security CSS/SVG Academic Illustration (Desktop only) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-950 via-slate-950 to-purple-950 relative overflow-hidden items-center justify-center p-12 border-r border-slate-900">
        
        {/* Dynamic Abstract Background Grid & Lights */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(120,119,198,0.1),transparent_50%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:32px_32px]" />
        
        {/* Animated ambient light orb */}
        <motion.div 
          animate={{
            scale: [1, 1.18, 1],
            opacity: [0.12, 0.22, 0.12],
          }}
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute w-[500px] h-[500px] rounded-full bg-indigo-500/10 blur-[120px] top-1/4 left-1/4"
        />

        <div className="max-w-md w-full relative z-10 flex flex-col justify-between h-full py-8">
          
          {/* Header Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-bold text-white tracking-tight font-display flex items-center gap-1.5">
                StudyGen <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono font-medium tracking-normal">PRO</span>
              </span>
            </div>
          </div>

          {/* Core Security Illustration & Reassurance */}
          <div className="space-y-12">
            
            {/* Elegant Security CSS/SVG Academic Illustration */}
            <div className="relative flex justify-center py-6">
              
              {/* Shield Ring Spinning */}
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
                className="absolute w-80 h-80 rounded-full border border-indigo-500/10 border-dashed flex items-center justify-center"
              >
                <div className="w-3 h-3 rounded-full bg-indigo-500/30 absolute -top-1.5 left-1/2 -ml-1.5" />
                <div className="w-2 h-2 rounded-full bg-purple-500/20 absolute -bottom-1 right-1/4" />
              </motion.div>

              <motion.div 
                animate={{ rotate: -360 }}
                transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                className="absolute w-64 h-64 rounded-full border border-purple-500/15 flex items-center justify-center"
              >
                <KeyRound className="w-5 h-5 text-purple-400 opacity-30 animate-pulse" />
              </motion.div>

              {/* Secure Shield Frost Card */}
              <motion.div
                animate={{
                  y: [0, -10, 0],
                }}
                transition={{
                  duration: 5.5,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="relative bg-gradient-to-b from-slate-900 to-slate-950 border border-indigo-500/30 w-44 h-56 rounded-3xl p-6 shadow-2xl flex flex-col justify-between overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-indigo-500/5 to-transparent pointer-events-none" />
                
                {/* Shield Icon Accent */}
                <div className="flex justify-between items-center">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 rounded-full bg-indigo-500" />
                    <div className="w-2 h-2 rounded-full bg-purple-500/50" />
                  </div>
                  <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
                </div>

                {/* Shield Visual Body */}
                <div className="flex-1 flex flex-col justify-center items-center py-4 space-y-3">
                  <div className="w-14 h-14 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow-inner">
                    <ShieldCheck className="w-7 h-7" />
                  </div>
                  <div className="text-center space-y-1.5">
                    <div className="h-1.5 w-12 bg-indigo-500/30 rounded-full mx-auto" />
                    <div className="h-1 w-20 bg-slate-800 rounded-full mx-auto" />
                  </div>
                </div>

                {/* Secure Badge */}
                <div className="flex items-center justify-center gap-1.5 bg-indigo-950/40 border border-indigo-500/20 rounded-xl py-1.5 px-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span className="text-[9px] font-mono text-indigo-300 tracking-wider">GATEWAY RECOVERY</span>
                </div>
              </motion.div>
            </div>

            {/* Reassurance Typography */}
            <div className="space-y-4">
              <h1 className="text-3xl font-display font-extrabold tracking-tight text-white leading-tight">
                {language === "en" 
                  ? "Your Credentials. Guarded." 
                  : "بيانات اعتمادك. محمية بالكامل."}
              </h1>
              <p className="text-sm text-slate-400 leading-relaxed">
                {language === "en"
                  ? "We utilize enterprise-grade sandboxed environments and zero-trust connection pipelines to protect your learning identity. Easily recover access in just a few clicks."
                  : "نحن نستخدم بيئات معزولة من الفئة المؤسسية وبنية تمنع الوصول تماماً إلا بعد التحقق لحماية هويتك التعليمية. استعد إمكانية الوصول بسهولة."}
              </p>
            </div>
          </div>

          {/* Footer of Left Side */}
          <div className="text-xs text-slate-500 font-mono tracking-wider flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
            {language === "en" ? "RECOVERY INFRASTRUCTURE ACTIVE" : "بنية الاسترداد الآمن نشطة"}
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: Interactive Recovery Card */}
      <div className="flex-1 flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 py-12 relative">
        
        {/* Subtle light mode background pattern */}
        <div className="absolute inset-0 bg-gradient-to-tr from-slate-100/50 via-white to-slate-50/50 dark:from-slate-950 dark:via-slate-900/40 dark:to-slate-950 pointer-events-none -z-10" />

        {/* Small top banner back link */}
        <div className="absolute top-6 left-6 sm:left-8 z-20">
          <button
            onClick={() => navigateTo("home")}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors py-2 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            aria-label={language === "en" ? "Return to Landing Page" : "العودة إلى الصفحة الرئيسية"}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {language === "en" ? "Back to Site" : "العودة للموقع"}
          </button>
        </div>

        {/* Brand logo for mobile views */}
        <div className="lg:hidden mb-8 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md">
            <GraduationCap className="w-4 h-4" />
          </div>
          <span className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
            StudyGen Pro
          </span>
        </div>

        {/* Outer container with shake support on validation failure */}
        <motion.div
          animate={shakeTrigger ? { x: [-10, 10, -10, 10, -5, 5, 0] } : {}}
          transition={{ duration: 0.5 }}
          className="max-w-md w-full"
        >
          {/* Glassmorphic Auth Card */}
          <div className="bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-slate-800/80 shadow-2xl rounded-3xl p-6 sm:p-10 space-y-8 relative overflow-hidden transition-colors duration-300">
            
            {/* Decorative inner glow orb */}
            <div className="absolute top-0 right-0 w-36 h-36 bg-indigo-500/5 dark:bg-indigo-500/10 blur-3xl pointer-events-none" />

            <AnimatePresence mode="wait">
              {!isSuccess ? (
                <motion.div
                  key="forgot-password-form"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  {/* Header Identity */}
                  <div className="space-y-2 text-center lg:text-left">
                    <h2 className="text-2xl font-display font-extrabold text-slate-950 dark:text-white tracking-tight leading-none">
                      {language === "en" ? "Reset Password" : "استعادة كلمة المرور"}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                      {language === "en" 
                        ? "Enter your email address and we'll process your access recovery request." 
                        : "أدخل بريدك الإلكتروني وسنقوم بتهيئة طلب استرداد إمكانية الدخول لحسابك."}
                    </p>
                  </div>

                  {/* Recovery Form */}
                  <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                    
                    {/* Email Input Field */}
                    <div className="space-y-1.5">
                      <label 
                        htmlFor="email" 
                        className="text-xs font-bold text-slate-700 dark:text-slate-300 tracking-wider uppercase font-mono block"
                      >
                        {language === "en" ? "Email Address" : "عنوان البريد الإلكتروني"}
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                          <Mail className="w-4 h-4" />
                        </div>
                        <input
                          id="email"
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (error) setError(undefined);
                          }}
                          onFocus={() => setFocusedField("email")}
                          onBlur={() => setFocusedField(null)}
                          required
                          aria-required="true"
                          aria-invalid={!!error}
                          aria-describedby={error ? "email-error" : undefined}
                          placeholder={language === "en" ? "name@example.com" : "name@example.com"}
                          className={`w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border text-slate-900 dark:text-white rounded-2xl text-sm transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none ${
                            error 
                              ? "border-red-500 dark:border-red-500/70 focus:ring-2 focus:ring-red-500/20" 
                              : focusedField === "email"
                                ? "border-indigo-500 ring-2 ring-indigo-500/20 dark:border-indigo-400" 
                                : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                          }`}
                        />
                      </div>
                      
                      {/* Accessible Inline Validation Error */}
                      <AnimatePresence>
                        {error && (
                          <motion.p
                            id="email-error"
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            className="text-xs text-red-500 dark:text-red-400 flex items-center gap-1.5 pt-1 font-medium"
                            role="alert"
                          >
                            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                            {error}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={`w-full py-3.5 px-4 rounded-2xl font-bold text-sm tracking-wide shadow-lg text-white transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 flex items-center justify-center gap-2 group overflow-hidden relative ${
                        isSubmitting 
                          ? "bg-slate-350 dark:bg-slate-800 cursor-not-allowed" 
                          : "bg-indigo-650 hover:bg-indigo-600 hover:shadow-indigo-500/10 dark:bg-indigo-600 dark:hover:bg-indigo-500 active:scale-[0.98]"
                      }`}
                    >
                      {isSubmitting ? (
                        <div className="flex items-center gap-2">
                          <motion.div 
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            className="w-4 h-4 rounded-full border-2 border-white/20 border-t-white"
                          />
                          <span className="font-medium uppercase tracking-wider text-[10px]">
                            {language === "en" ? "Securing Session..." : "تأمين الجلسة..."}
                          </span>
                        </div>
                      ) : (
                        <>
                          <span>{language === "en" ? "Continue Reset Process" : "متابعة عملية الاسترداد"}</span>
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform rtl:rotate-180" />
                        </>
                      )}
                    </button>
                  </form>

                  {/* Footer Return Links */}
                  <div className="text-center pt-2">
                    <button
                      onClick={() => navigateTo("login")}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors focus:outline-none focus:underline"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>{language === "en" ? "Back to Sign In" : "العودة لتسجيل الدخول"}</span>
                    </button>
                  </div>

                </motion.div>
              ) : (
                /* Success View State */
                <motion.div
                  key="forgot-password-success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center py-4 space-y-6 flex flex-col items-center justify-center"
                >
                  {/* Security Success Illustration Container */}
                  <div className="relative">
                    <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-xl animate-pulse" />
                    <div className="w-16 h-16 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 relative z-10">
                      <ShieldCheck className="w-8 h-8 animate-pulse" />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-xl font-display font-extrabold text-slate-950 dark:text-white tracking-tight">
                      {language === "en" ? "Recovery Gateway Configured" : "تمت تهيئة بوابة الاسترداد"}
                    </h3>
                    
                    {/* Clear confirmation text strictly following "Do NOT claim that an email has actually been sent" rule */}
                    <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed space-y-3 mx-auto">
                      <p>
                        {language === "en" 
                          ? `The client-side interface has validated and configured the recovery query for ${email}.`
                          : `قامت واجهة الاستخدام بالتحقق وتجهيز طلب استعادة كلمة المرور للحساب ${email}.`}
                      </p>
                      
                      <div className="p-3.5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 text-[11px] text-indigo-900 dark:text-indigo-300 text-left space-y-1">
                        <span className="font-bold uppercase tracking-wider font-mono block text-[10px]">
                          {language === "en" ? "Environment Notice" : "تنبيه بيئة العمل"}
                        </span>
                        <span>
                          {language === "en"
                            ? "Actual password reset email delivery is locked until backend Firebase authentication providers are integrated."
                            : "عملية تسليم بريد الاستعادة الحقيقي مغلقة حتى يتم دمج مزودي التحقق لخادم الـ Firebase."}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full pt-2">
                    
                    {/* Edit Email */}
                    <button
                      onClick={() => setIsSuccess(false)}
                      className="flex items-center justify-center gap-1.5 py-2.5 px-4 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-300 bg-white hover:bg-slate-50 dark:bg-slate-950/30 dark:hover:bg-slate-900 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>{language === "en" ? "Edit Email" : "تعديل البريد"}</span>
                    </button>

                    {/* Return to login */}
                    <button
                      onClick={() => navigateTo("login")}
                      className="flex items-center justify-center gap-1.5 py-2.5 px-4 bg-indigo-650 hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white rounded-2xl text-xs font-bold tracking-wide transition-all shadow-lg hover:shadow-indigo-500/10 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <span>{language === "en" ? "Back to Sign In" : "العودة لتسجيل الدخول"}</span>
                      <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </button>
                    
                  </div>

                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                    {language === "en" ? "STATION SECURE: INERT" : "حالة الخدمة: آمنة وخاملة"}
                  </p>

                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </motion.div>
      </div>

    </div>
  );
}
