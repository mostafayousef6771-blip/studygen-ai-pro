import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useLanguage } from "../../providers/LanguageProvider";
import { useRouter } from "../../providers/RouterProvider";
import { useToast } from "../../providers/ToastProvider";
import { useTheme } from "../../providers/ThemeProvider";
import { useAuth } from "../../providers/AuthProvider";
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  Sparkles, 
  GraduationCap, 
  AlertCircle,
  ShieldCheck,
  Chrome,
  Github
} from "lucide-react";

export function SignInView() {
  const { language, t } = useLanguage();
  const { navigateTo } = useRouter();
  const { showToast } = useToast();
  const { theme } = useTheme();
  const { signInDeveloperPreview, signInWithEmail, signInWithOAuth } = useAuth();

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validation states
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [shakeTrigger, setShakeTrigger] = useState(false);

  // Field touch/focus states for accessibility and visual rings
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // Ref to form for shake focus resetting
  const formRef = useRef<HTMLFormElement>(null);

  // Validate fields helper
  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};
    
    // Email validate
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      newErrors.email = language === "en" 
        ? "Email address is required to secure your account." 
        : "بريد المتابعة مطلوب لتأمين حسابك.";
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(trimmedEmail)) {
        newErrors.email = language === "en" 
          ? "Please provide a valid, well-formed email address." 
          : "يرجى إدخال عنوان بريد إلكتروني صالح ومهيأ بشكل صحيح.";
      }
    }

    // Password validate
    if (!password) {
      newErrors.password = language === "en" 
        ? "Security password is required." 
        : "كلمة مرور الأمان مطلوبة.";
    } else if (password.length < 6) {
      newErrors.password = language === "en" 
        ? "Password must be at least 6 characters in length." 
        : "يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isSubmitting) return;

    const isValid = validateForm();

    if (!isValid) {
      // Trigger shake animation
      setShakeTrigger(true);
      setTimeout(() => setShakeTrigger(false), 500);
      
      // Accessibility announcement for screen readers
      const firstError = Object.values(errors)[0];
      if (firstError) {
        showToast(firstError, "error");
      }
      return;
    }

    setIsSubmitting(true);
    try {
      await signInWithEmail(email, password);
      showToast(
        language === "en"
          ? "Welcome back! Access to your workspace is granted."
          : "مرحباً بك مجدداً! تم السماح بالدخول لمساحة العمل الخاصة بك.",
        "success"
      );
      navigateTo("dashboard");
    } catch (err: any) {
      showToast(err?.message || "Sign in failed. Please verify your credentials.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOAuthClick = async (provider: "Google" | "GitHub") => {
    try {
      const prov = provider === "Google" ? "google" : "github";
      await signInWithOAuth(prov);
      showToast(
        language === "en"
          ? `Authenticated via ${provider} successfully!`
          : `تم التحقق عبر ${provider} بنجاح!`,
        "success"
      );
      navigateTo("dashboard");
    } catch (err: any) {
      showToast(err?.message || `Authentication with ${provider} failed.`, "error");
    }
  };

  const handleForgotPassword = () => {
    navigateTo("forgot-password");
  };

  return (
    <div className="min-h-screen flex items-stretch bg-slate-50 dark:bg-slate-950 transition-colors duration-500 overflow-hidden">
      
      {/* LEFT SIDE: Brand Logo, Headline, CSS/SVG Minimal Academic Illustration (Desktop only) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-950 via-slate-950 to-purple-950 relative overflow-hidden items-center justify-center p-12 border-r border-slate-900">
        
        {/* Dynamic Abstract Background Grid & Lights */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(120,119,198,0.1),transparent_50%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:32px_32px]" />
        
        {/* Animated ambient light orb */}
        <motion.div 
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.15, 0.25, 0.15],
          }}
          transition={{
            duration: 8,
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

          {/* Core Illustration & Message */}
          <div className="space-y-12">
            
            {/* Elegant academic CSS/SVG Illustration */}
            <div className="relative flex justify-center py-6">
              
              {/* Spinning cosmic orbit */}
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                className="absolute w-72 h-72 rounded-full border border-indigo-500/20 border-dashed flex items-center justify-center"
              >
                <div className="w-3 h-3 rounded-full bg-indigo-400 absolute -top-1.5 left-1/2 -ml-1.5 shadow-lg shadow-indigo-400/50" />
                <div className="w-2 h-2 rounded-full bg-purple-400 absolute -bottom-1 right-1/4 shadow-lg shadow-purple-400/50" />
              </motion.div>

              <motion.div 
                animate={{ rotate: -360 }}
                transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                className="absolute w-56 h-56 rounded-full border border-purple-500/10 flex items-center justify-center"
              >
                <div className="w-2 h-2 rounded-full bg-pink-400 absolute left-2 top-1/4 shadow-lg shadow-pink-400/50" />
              </motion.div>

              {/* Main Glowing Book / Academic Seal Component */}
              <motion.div
                animate={{
                  y: [0, -12, 0],
                }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="relative bg-gradient-to-b from-slate-900 to-slate-950 border border-indigo-500/30 w-44 h-56 rounded-3xl p-6 shadow-2xl flex flex-col justify-between overflow-hidden"
              >
                {/* Micro frosted glow overlay inside book card */}
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-indigo-500/5 to-transparent pointer-events-none" />
                
                {/* Top Book Accent */}
                <div className="flex justify-between items-center">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 rounded-full bg-indigo-500" />
                    <div className="w-2 h-2 rounded-full bg-purple-500/50" />
                  </div>
                  <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
                </div>

                {/* Center SVG book lines */}
                <div className="space-y-2 py-4 flex-1 flex flex-col justify-center">
                  <div className="h-1 w-2/3 bg-indigo-500/40 rounded-full" />
                  <div className="h-1 w-full bg-slate-800 rounded-full" />
                  <div className="h-1 w-5/6 bg-slate-800 rounded-full" />
                  <div className="h-1 w-4/5 bg-slate-800 rounded-full" />
                  <div className="h-1 w-2/3 bg-purple-500/40 rounded-full" />
                </div>

                {/* Lower Badge */}
                <div className="flex items-center gap-2 bg-indigo-505/10 bg-indigo-950/40 border border-indigo-500/20 rounded-xl px-2.5 py-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="text-[10px] font-mono text-indigo-300 tracking-wider">SECURE AES</span>
                </div>
              </motion.div>
            </div>

            {/* Typography */}
            <div className="space-y-4">
              <h1 className="text-3xl font-display font-extrabold tracking-tight text-white leading-tight">
                {language === "en" 
                  ? "Elevate Your Cognitive Performance." 
                  : "ارتقِ بمستوى أدائك المعرفي والدراسي."}
              </h1>
              <p className="text-sm text-slate-400 leading-relaxed">
                {language === "en"
                  ? "Unlock customized micro-study plans, generative conceptual maps, interactive flashcard recall systems, and collaborative smart summaries built in privacy."
                  : "افتح آفاقاً جديدة مع خطط الدراسة المصغرة، وخرائط المفاهيم التوليدية، وبطاقات الاستذكار التفاعلية، والملخصات الذكية لحماية خصوصيتك."}
              </p>
            </div>
          </div>

          {/* Footer of Left Side */}
          <div className="text-xs text-slate-500 font-mono tracking-wider flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {language === "en" ? "SECURE IDENTITY SERVER ACTIVE" : "خادم الهوية الآمن نشط"}
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: Authentication Gateway Card */}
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
            <ArrowRight className="w-3.5 h-3.5 rotate-180 rtl:rotate-0" />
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

        {/* Outer container with shake support on submission failure */}
        <motion.div
          animate={shakeTrigger ? { x: [-10, 10, -10, 10, -5, 5, 0] } : {}}
          transition={{ duration: 0.5 }}
          className="max-w-md w-full"
        >
          {/* Glassmorphic Auth Card */}
          <div className="bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-slate-800/80 shadow-2xl rounded-3xl p-6 sm:p-10 space-y-8 relative overflow-hidden transition-colors duration-300">
            
            {/* Soft decorative glow behind card inside */}
            <div className="absolute top-0 right-0 w-36 h-36 bg-indigo-500/5 dark:bg-indigo-500/10 blur-3xl pointer-events-none" />

            {/* Header Identity */}
            <div className="space-y-2 text-center lg:text-left">
              <h2 className="text-2xl font-display font-extrabold text-slate-950 dark:text-white tracking-tight leading-none">
                {language === "en" ? "Sign In" : "تسجيل الدخول"}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {language === "en" 
                  ? "Enter your secure credentials to resume study modules." 
                  : "أدخل بيانات اعتمادك الآمنة لاستئناف وحدات الدراسة الخاصة بك."}
              </p>
            </div>

            {/* Sign In Form */}
            <form onSubmit={handleSubmit} ref={formRef} className="space-y-5" noValidate>
              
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
                      if (errors.email) setErrors(prev => ({ ...prev, email: undefined }));
                    }}
                    onFocus={() => setFocusedField("email")}
                    onBlur={() => setFocusedField(null)}
                    required
                    aria-required="true"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    placeholder={language === "en" ? "name@example.com" : "name@example.com"}
                    className={`w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border text-slate-900 dark:text-white rounded-2xl text-sm transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none ${
                      errors.email 
                        ? "border-red-500 dark:border-red-500/70 focus:ring-2 focus:ring-red-500/20" 
                        : focusedField === "email"
                          ? "border-indigo-500 ring-2 ring-indigo-500/20 dark:border-indigo-400" 
                          : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                  />
                </div>
                
                {/* Accessible Validation Error */}
                <AnimatePresence>
                  {errors.email && (
                    <motion.p
                      id="email-error"
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="text-xs text-red-500 dark:text-red-400 flex items-center gap-1.5 pt-1 font-medium"
                      role="alert"
                    >
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                      {errors.email}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Password Input Field */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label 
                    htmlFor="password" 
                    className="text-xs font-bold text-slate-700 dark:text-slate-300 tracking-wider uppercase font-mono block"
                  >
                    {language === "en" ? "Password" : "كلمة المرور"}
                  </label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-xs font-semibold text-indigo-650 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors focus:outline-none focus:underline"
                    tabIndex={0}
                  >
                    {language === "en" ? "Forgot Password?" : "نسيت كلمة المرور؟"}
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) setErrors(prev => ({ ...prev, password: undefined }));
                    }}
                    onFocus={() => setFocusedField("password")}
                    onBlur={() => setFocusedField(null)}
                    required
                    aria-required="true"
                    aria-invalid={!!errors.password}
                    aria-describedby={errors.password ? "password-error" : undefined}
                    placeholder="••••••••"
                    className={`w-full pl-11 pr-11 py-3 bg-slate-50 dark:bg-slate-950 border text-slate-900 dark:text-white rounded-2xl text-sm transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none ${
                      errors.password 
                        ? "border-red-500 dark:border-red-500/70 focus:ring-2 focus:ring-red-500/20" 
                        : focusedField === "password"
                          ? "border-indigo-500 ring-2 ring-indigo-500/20 dark:border-indigo-400" 
                          : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                  />
                  
                  {/* Show/Hide Button */}
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors focus:outline-none"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Accessible Validation Error */}
                <AnimatePresence>
                  {errors.password && (
                    <motion.p
                      id="password-error"
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="text-xs text-red-500 dark:text-red-400 flex items-center gap-1.5 pt-1 font-medium"
                      role="alert"
                    >
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                      {errors.password}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Remember Me Toggle */}
              <div className="flex items-center">
                <input
                  id="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded-lg border-slate-300 dark:border-slate-800 text-indigo-650 bg-slate-50 dark:bg-slate-950 focus:ring-indigo-500 focus:ring-offset-0 transition-colors"
                />
                <label 
                  htmlFor="remember-me" 
                  className="ml-2.5 text-xs text-slate-500 dark:text-slate-400 select-none cursor-pointer"
                >
                  {language === "en" ? "Remember this device for 30 days" : "تذكر هذا الجهاز لمدة 30 يومًا"}
                </label>
              </div>

              {/* Submission Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full py-3.5 px-4 rounded-2xl font-bold text-sm tracking-wide shadow-lg text-white transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 flex items-center justify-center gap-2 group overflow-hidden relative ${
                  isSubmitting 
                    ? "bg-slate-350 dark:bg-slate-800 cursor-not-allowed" 
                    : "bg-indigo-650 hover:bg-indigo-600 hover:shadow-indigo-500/10 dark:bg-indigo-600 dark:hover:bg-indigo-500 active:scale-[0.98]"
                }`}
              >
                {/* Button loading shimmer */}
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-4 h-4 rounded-full border-2 border-white/20 border-t-white"
                    />
                    <span className="font-medium">
                      {language === "en" ? "VERIFYING CRYPTOGRAPHIC SESSION..." : "جاري التحقق من الجلسة المشفرة..."}
                    </span>
                  </div>
                ) : (
                  <>
                    <span>{language === "en" ? "Sign In Securely" : "تسجيل الدخول بشكل آمن"}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform rtl:rotate-180" />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative py-1 flex items-center justify-center">
              <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
              <span className="absolute bg-white dark:bg-[#111827] px-4 text-[10px] sm:text-xs font-bold text-slate-400 dark:text-slate-650 tracking-wider uppercase font-mono transition-colors">
                {language === "en" ? "OR CONTINUE WITH" : "أو الاستمرار بواسطة"}
              </span>
            </div>

            {/* Third-Party OAuth providers (strictly as UI placeholder) */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleOAuthClick("Google")}
                className="flex items-center justify-center gap-2.5 py-3 px-4 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-300 bg-white/50 dark:bg-slate-950/20 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                aria-label={language === "en" ? "Sign in with Google" : "تسجيل الدخول باستخدام جوجل"}
              >
                <Chrome className="w-4 h-4 text-red-500" />
                <span>Google</span>
              </button>

              <button
                type="button"
                onClick={() => handleOAuthClick("GitHub")}
                className="flex items-center justify-center gap-2.5 py-3 px-4 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-300 bg-white/50 dark:bg-slate-950/20 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                aria-label={language === "en" ? "Sign in with GitHub" : "تسجيل الدخول باستخدام جيت هاب"}
              >
                <Github className="w-4 h-4 text-slate-900 dark:text-white" />
                <span>GitHub</span>
              </button>
            </div>

            {/* Switch to Sign Up */}
            <div className="text-center pt-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {language === "en" ? "Don't have an account?" : "ليس لديك حساب؟"}{" "}
                <button
                  type="button"
                  onClick={() => navigateTo("register")}
                  className="font-bold text-indigo-650 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors focus:outline-none hover:underline"
                >
                  {language === "en" ? "Create Account" : "إنشاء حساب"}
                </button>
              </p>
            </div>

            {/* Development Mode integrated bypass */}
            {((import.meta as any).env?.DEV) && (
              <div className="pt-4 border-t border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      if (signInDeveloperPreview) {
                        await signInDeveloperPreview();
                        navigateTo("dashboard");
                        showToast("Developer Preview Activated: Welcome Developer!", "success");
                      }
                    } catch (err: any) {
                      showToast(err?.message || "Failed to enter Developer Preview.", "error");
                    }
                  }}
                  className="w-full py-2.5 px-4 rounded-xl border border-indigo-500/30 hover:border-indigo-500 bg-indigo-500/5 hover:bg-indigo-500/10 text-indigo-650 dark:text-indigo-400 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer hover:shadow-sm"
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Launch Developer Preview</span>
                </button>
              </div>
            )}

          </div>
        </motion.div>
      </div>

    </div>
  );
}
