import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useLanguage } from "../../providers/LanguageProvider";
import { useRouter } from "../../providers/RouterProvider";
import { useToast } from "../../providers/ToastProvider";
import { useTheme } from "../../providers/ThemeProvider";
import { useAuth } from "../../providers/AuthProvider";
import { 
  Mail, 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  Sparkles, 
  GraduationCap, 
  AlertCircle,
  ShieldCheck,
  Chrome,
  Github,
  Check,
  X,
  Compass,
  ArrowLeft
} from "lucide-react";

export function SignUpView() {
  const { language } = useLanguage();
  const { navigateTo } = useRouter();
  const { showToast } = useToast();
  const { theme } = useTheme();
  const { signUpWithEmail, signInWithOAuth } = useAuth();

  // Form states
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Field validation and focus states
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [errors, setErrors] = useState<{
    firstName?: string;
    lastName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    agreeTerms?: string;
  }>({});
  const [shakeTrigger, setShakeTrigger] = useState(false);

  // Live password requirements
  const [requirements, setRequirements] = useState({
    hasUppercase: false,
    hasLowercase: false,
    hasNumber: false,
    hasSpecial: false,
    hasMinLength: false,
  });

  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    textEn: "Weak",
    textAr: "ضعيف",
    color: "bg-red-500"
  });

  // Track password requirements on type
  useEffect(() => {
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const hasMinLength = password.length >= 8;

    setRequirements({
      hasUppercase,
      hasLowercase,
      hasNumber,
      hasSpecial,
      hasMinLength,
    });

    // Calculate score (0 to 5)
    let score = 0;
    if (hasUppercase) score++;
    if (hasLowercase) score++;
    if (hasNumber) score++;
    if (hasSpecial) score++;
    if (hasMinLength) score++;

    let textEn = "Very Weak";
    let textAr = "ضعيف جداً";
    let color = "bg-red-500";

    if (score === 2) {
      textEn = "Weak";
      textAr = "ضعيف";
      color = "bg-orange-500";
    } else if (score === 3) {
      textEn = "Fair";
      textAr = "متوسط";
      color = "bg-yellow-500";
    } else if (score === 4) {
      textEn = "Good";
      textAr = "جيد";
      color = "bg-emerald-500/80";
    } else if (score === 5) {
      textEn = "Strong & Secure";
      textAr = "قوي وآمن";
      color = "bg-indigo-500";
    }

    setPasswordStrength({ score, textEn, textAr, color });
  }, [password]);

  // Form submit handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isSuccess) return;

    const newErrors: typeof errors = {};

    // First Name
    if (!firstName.trim()) {
      newErrors.firstName = language === "en" ? "First name is required." : "الاسم الأول مطلوب.";
    }

    // Last Name
    if (!lastName.trim()) {
      newErrors.lastName = language === "en" ? "Last name is required." : "اسم العائلة مطلوب.";
    }

    // Email
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      newErrors.email = language === "en" ? "Email address is required." : "عنوان البريد الإلكتروني مطلوب.";
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(trimmedEmail)) {
        newErrors.email = language === "en" ? "Provide a valid email address." : "يرجى إدخال بريد إلكتروني صالح.";
      }
    }

    // Password strength verification
    const allReqsMet = Object.values(requirements).every(val => val);
    if (!password) {
      newErrors.password = language === "en" ? "Password is required." : "كلمة المرور مطلوبة.";
    } else if (!allReqsMet) {
      newErrors.password = language === "en" ? "Password must meet all safety requirements." : "يجب أن تفي كلمة المرور بجميع متطلبات الأمان.";
    }

    // Confirm Password
    if (!confirmPassword) {
      newErrors.confirmPassword = language === "en" ? "Confirming your password is required." : "تأكيد كلمة المرور مطلوب.";
    } else if (confirmPassword !== password) {
      newErrors.confirmPassword = language === "en" ? "Passwords do not match." : "كلمتا المرور غير متطابقتين.";
    }

    // Agree terms
    if (!agreeTerms) {
      newErrors.agreeTerms = language === "en" ? "You must accept the terms of service." : "يجب عليك قبول شروط الخدمة.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setShakeTrigger(true);
      setTimeout(() => setShakeTrigger(false), 500);

      // Speak first error
      const firstError = Object.values(newErrors)[0];
      if (firstError) {
        showToast(firstError, "error");
      }
      return;
    }

    // Submit action
    setIsSubmitting(true);

    const displayName = `${firstName.trim()} ${lastName.trim()}`.trim();
    try {
      await signUpWithEmail(email, password, displayName);
      setIsSuccess(true);
      showToast(
        language === "en" 
          ? "Account created and secured successfully!" 
          : "تم إنشاء وتأمين حسابك بنجاح!",
        "success"
      );
      setTimeout(() => {
        navigateTo("dashboard");
      }, 1500);
    } catch (err: any) {
      showToast(err?.message || "Sign up failed. Please try again.", "error");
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
          ? `Registered via ${provider} successfully!`
          : `تم التسجيل عبر ${provider} بنجاح!`,
        "success"
      );
      navigateTo("dashboard");
    } catch (err: any) {
      showToast(err?.message || `Registration with ${provider} failed.`, "error");
    }
  };

  return (
    <div className="min-h-screen flex items-stretch bg-slate-50 dark:bg-slate-950 transition-colors duration-500 overflow-hidden">
      
      {/* LEFT SIDE: Brand Logo, Headline, CSS/SVG Academic Illustration (Desktop only) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-950 via-slate-950 to-purple-950 relative overflow-hidden items-center justify-center p-12 border-r border-slate-900">
        
        {/* Dynamic Abstract Background Grid & Lights */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(120,119,198,0.1),transparent_50%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:32px_32px]" />
        
        {/* Animated ambient light orb */}
        <motion.div 
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.2, 0.1],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute w-[500px] h-[500px] rounded-full bg-purple-500/10 blur-[120px] top-1/3 left-1/3"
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
            
            {/* Elegant compass/astrolabe CSS/SVG Academic Illustration */}
            <div className="relative flex justify-center py-6">
              
              {/* Spinning compass card rings */}
              <motion.div 
                animate={{ rotate: -360 }}
                transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
                className="absolute w-80 h-80 rounded-full border border-purple-500/20 border-dashed flex items-center justify-center"
              >
                <div className="w-1.5 h-10 bg-gradient-to-b from-indigo-400 to-transparent absolute top-0 rounded-full" />
                <div className="w-1.5 h-10 bg-gradient-to-t from-purple-400 to-transparent absolute bottom-0 rounded-full" />
              </motion.div>

              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                className="absolute w-64 h-64 rounded-full border border-indigo-500/10 flex items-center justify-center"
              >
                <Compass className="w-6 h-6 text-indigo-450 opacity-40 animate-pulse" />
              </motion.div>

              {/* Main Frosted Smart Capsule Portal */}
              <motion.div
                animate={{
                  y: [0, 10, 0],
                }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="relative bg-gradient-to-b from-slate-900 via-indigo-950/20 to-slate-950 border border-purple-500/30 w-44 h-56 rounded-3xl p-6 shadow-2xl flex flex-col justify-between overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-bl from-transparent via-purple-500/5 to-transparent pointer-events-none" />
                
                {/* Micro constellation nodes inside card */}
                <div className="flex justify-between items-center">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-purple-500 shadow-md shadow-purple-500/50" />
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500/40" />
                  </div>
                  <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
                </div>

                <div className="flex-1 flex flex-col justify-center items-center py-4 space-y-3">
                  {/* Decorative Shield Emblem */}
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-400/30 flex items-center justify-center">
                    <ShieldCheck className="w-6 h-6 text-indigo-450" />
                  </div>
                  <div className="text-center space-y-1">
                    <div className="h-1.5 w-16 bg-purple-500/40 rounded-full mx-auto" />
                    <div className="h-1 w-24 bg-slate-800 rounded-full mx-auto" />
                  </div>
                </div>

                {/* Secure Cryptographic Anchor indicator */}
                <div className="flex items-center justify-center gap-1.5 bg-purple-950/40 border border-purple-500/20 rounded-xl py-1.5 px-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[9px] font-mono text-purple-300 tracking-wider">JOURNEY SECURED</span>
                </div>
              </motion.div>
            </div>

            {/* Typography */}
            <div className="space-y-4">
              <h1 className="text-3xl font-display font-extrabold tracking-tight text-white leading-tight">
                {language === "en" 
                  ? "Launch Your Learning Odyssey." 
                  : "ابدأ مسيرتك التعليمية الفريدة."}
              </h1>
              <p className="text-sm text-slate-400 leading-relaxed">
                {language === "en"
                  ? "Join StudyGen Pro to organize custom notes, prepare custom adaptive quizzing decks, and track comprehensive cognitive growth stats."
                  : "انضم إلى ستادي جين برو لتنظيم ملاحظاتك، وإعداد مجموعات اختبار تكيفية مخصصة، ومتابعة إحصائيات نموك المعرفي الشامل."}
              </p>
            </div>
          </div>

          {/* Footer of Left Side */}
          <div className="text-xs text-slate-500 font-mono tracking-wider flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {language === "en" ? "REGISTRATION INTERFACE SECURE" : "واجهة التسجيل مشفرة ونشطة"}
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: Interactive Sign Up Gateway */}
      <div className="flex-1 flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 py-12 relative">
        
        {/* Ambient background pattern */}
        <div className="absolute inset-0 bg-gradient-to-tr from-slate-100/50 via-white to-slate-50/50 dark:from-slate-950 dark:via-slate-900/40 dark:to-slate-950 pointer-events-none -z-10" />

        {/* Action navigation back to Landing Page */}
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

        {/* Small Logo for mobile views */}
        <div className="lg:hidden mb-8 flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md">
            <GraduationCap className="w-4 h-4" />
          </div>
          <span className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
            StudyGen Pro
          </span>
        </div>

        {/* Form panel container with animate presence */}
        <motion.div
          animate={shakeTrigger ? { x: [-10, 10, -10, 10, -5, 5, 0] } : {}}
          transition={{ duration: 0.5 }}
          className="max-w-md w-full"
        >
          {/* Main Card Wrapper */}
          <div className="bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-slate-800/80 shadow-2xl rounded-3xl p-6 sm:p-10 space-y-8 relative overflow-hidden transition-colors duration-300">
            
            {/* Top glass glow orb */}
            <div className="absolute top-0 right-0 w-36 h-36 bg-purple-500/5 dark:bg-purple-500/10 blur-3xl pointer-events-none" />

            <AnimatePresence mode="wait">
              {!isSuccess ? (
                <motion.div
                  key="signup-form-step"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  {/* Header */}
                  <div className="space-y-2 text-center lg:text-left">
                    <h2 className="text-2xl font-display font-extrabold text-slate-950 dark:text-white tracking-tight leading-none">
                      {language === "en" ? "Create Account" : "إنشاء حساب جديد"}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                      {language === "en" 
                        ? "Register to begin custom micro-study experiences." 
                        : "سجّل للبدء في تجارب دراسية مصغّرة وتفاعلية مخصصة."}
                    </p>
                  </div>

                  {/* Input Form Fields */}
                  <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    
                    {/* First and Last Name row */}
                    <div className="grid grid-cols-2 gap-4">
                      {/* First Name */}
                      <div className="space-y-1">
                        <label 
                          htmlFor="firstName" 
                          className="text-[10px] font-bold text-slate-700 dark:text-slate-300 tracking-wider uppercase font-mono block"
                        >
                          {language === "en" ? "First Name" : "الاسم الأول"}
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                            <User className="w-3.5 h-3.5" />
                          </div>
                          <input
                            id="firstName"
                            type="text"
                            value={firstName}
                            onChange={(e) => {
                              setFirstName(e.target.value);
                              if (errors.firstName) setErrors(prev => ({ ...prev, firstName: undefined }));
                            }}
                            onFocus={() => setFocusedField("firstName")}
                            onBlur={() => setFocusedField(null)}
                            required
                            placeholder={language === "en" ? "Alex" : "أحمد"}
                            className={`w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-950 border text-slate-900 dark:text-white rounded-xl text-xs transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none ${
                              errors.firstName 
                                ? "border-red-500 dark:border-red-500/70 focus:ring-2 focus:ring-red-500/20" 
                                : focusedField === "firstName"
                                  ? "border-indigo-500 ring-2 ring-indigo-500/20 dark:border-indigo-400" 
                                  : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                            }`}
                          />
                        </div>
                      </div>

                      {/* Last Name */}
                      <div className="space-y-1">
                        <label 
                          htmlFor="lastName" 
                          className="text-[10px] font-bold text-slate-700 dark:text-slate-300 tracking-wider uppercase font-mono block"
                        >
                          {language === "en" ? "Last Name" : "اسم العائلة"}
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                            <User className="w-3.5 h-3.5" />
                          </div>
                          <input
                            id="lastName"
                            type="text"
                            value={lastName}
                            onChange={(e) => {
                              setLastName(e.target.value);
                              if (errors.lastName) setErrors(prev => ({ ...prev, lastName: undefined }));
                            }}
                            onFocus={() => setFocusedField("lastName")}
                            onBlur={() => setFocusedField(null)}
                            required
                            placeholder={language === "en" ? "Smith" : "صالح"}
                            className={`w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-950 border text-slate-900 dark:text-white rounded-xl text-xs transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none ${
                              errors.lastName 
                                ? "border-red-500 dark:border-red-500/70 focus:ring-2 focus:ring-red-500/20" 
                                : focusedField === "lastName"
                                  ? "border-indigo-500 ring-2 ring-indigo-500/20 dark:border-indigo-400" 
                                  : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                            }`}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Email Input */}
                    <div className="space-y-1">
                      <label 
                        htmlFor="email" 
                        className="text-[10px] font-bold text-slate-700 dark:text-slate-300 tracking-wider uppercase font-mono block"
                      >
                        {language === "en" ? "Email Address" : "عنوان البريد الإلكتروني"}
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                          <Mail className="w-3.5 h-3.5" />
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
                          placeholder="name@example.com"
                          className={`w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-950 border text-slate-900 dark:text-white rounded-xl text-xs transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none ${
                            errors.email 
                              ? "border-red-500 dark:border-red-500/70 focus:ring-2 focus:ring-red-500/20" 
                              : focusedField === "email"
                                ? "border-indigo-500 ring-2 ring-indigo-500/20 dark:border-indigo-400" 
                                : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                          }`}
                        />
                      </div>
                    </div>

                    {/* Password Input with live indicators */}
                    <div className="space-y-1">
                      <label 
                        htmlFor="password" 
                        className="text-[10px] font-bold text-slate-700 dark:text-slate-300 tracking-wider uppercase font-mono block"
                      >
                        {language === "en" ? "Create Password" : "إنشاء كلمة مرور"}
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                          <Lock className="w-3.5 h-3.5" />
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
                          placeholder="••••••••"
                          className={`w-full pl-9 pr-10 py-2.5 bg-slate-50 dark:bg-slate-950 border text-slate-900 dark:text-white rounded-xl text-xs transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none ${
                            errors.password 
                              ? "border-red-500 dark:border-red-500/70 focus:ring-2 focus:ring-red-500/20" 
                              : focusedField === "password"
                                ? "border-indigo-500 ring-2 ring-indigo-500/20 dark:border-indigo-400" 
                                : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors focus:outline-none"
                        >
                          {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>

                      {/* Password Strength Meter */}
                      {password.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="text-slate-400 dark:text-slate-500 font-mono">
                              {language === "en" ? "Strength:" : "القوة:"}
                            </span>
                            <span className="font-bold text-slate-700 dark:text-slate-300">
                              {language === "en" ? passwordStrength.textEn : passwordStrength.textAr}
                            </span>
                          </div>
                          {/* Live Strength segments */}
                          <div className="grid grid-cols-5 gap-1 h-1.5">
                            {[1, 2, 3, 4, 5].map((index) => (
                              <div 
                                key={index} 
                                className={`h-full rounded-full transition-all duration-300 ${
                                  passwordStrength.score >= index 
                                    ? passwordStrength.color 
                                    : "bg-slate-200 dark:bg-slate-800"
                                }`}
                              />
                            ))}
                          </div>

                          {/* Requirement Indicators */}
                          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 pt-1">
                            <div className="flex items-center gap-1.5 text-[10px]">
                              {requirements.hasMinLength ? (
                                <Check className="w-3 h-3 text-emerald-500 flex-shrink-0" />
                              ) : (
                                <X className="w-3 h-3 text-slate-350 dark:text-slate-600 flex-shrink-0" />
                              )}
                              <span className={requirements.hasMinLength ? "text-slate-600 dark:text-slate-300" : "text-slate-400 dark:text-slate-500"}>
                                {language === "en" ? "8+ Characters" : "8 أحرف أو أكثر"}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 text-[10px]">
                              {requirements.hasUppercase ? (
                                <Check className="w-3 h-3 text-emerald-500 flex-shrink-0" />
                              ) : (
                                <X className="w-3 h-3 text-slate-350 dark:text-slate-600 flex-shrink-0" />
                              )}
                              <span className={requirements.hasUppercase ? "text-slate-600 dark:text-slate-300" : "text-slate-400 dark:text-slate-500"}>
                                {language === "en" ? "Uppercase Letter" : "حرف كبير"}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 text-[10px]">
                              {requirements.hasLowercase ? (
                                <Check className="w-3 h-3 text-emerald-500 flex-shrink-0" />
                              ) : (
                                <X className="w-3 h-3 text-slate-350 dark:text-slate-600 flex-shrink-0" />
                              )}
                              <span className={requirements.hasLowercase ? "text-slate-600 dark:text-slate-300" : "text-slate-400 dark:text-slate-500"}>
                                {language === "en" ? "Lowercase Letter" : "حرف صغير"}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 text-[10px]">
                              {requirements.hasNumber ? (
                                <Check className="w-3 h-3 text-emerald-500 flex-shrink-0" />
                              ) : (
                                <X className="w-3 h-3 text-slate-350 dark:text-slate-600 flex-shrink-0" />
                              )}
                              <span className={requirements.hasNumber ? "text-slate-600 dark:text-slate-300" : "text-slate-400 dark:text-slate-500"}>
                                {language === "en" ? "Numeric digit" : "رقم عددي"}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 text-[10px] col-span-2">
                              {requirements.hasSpecial ? (
                                <Check className="w-3 h-3 text-emerald-500 flex-shrink-0" />
                              ) : (
                                <X className="w-3 h-3 text-slate-350 dark:text-slate-600 flex-shrink-0" />
                              )}
                              <span className={requirements.hasSpecial ? "text-slate-600 dark:text-slate-300" : "text-slate-400 dark:text-slate-500"}>
                                {language === "en" ? "Special character (!@#$%^&*)" : "رمز خاص (!@#$%^&*)"}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Confirm Password Input */}
                    <div className="space-y-1">
                      <label 
                        htmlFor="confirmPassword" 
                        className="text-[10px] font-bold text-slate-700 dark:text-slate-300 tracking-wider uppercase font-mono block"
                      >
                        {language === "en" ? "Confirm Password" : "تأكيد كلمة المرور"}
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                          <Lock className="w-3.5 h-3.5" />
                        </div>
                        <input
                          id="confirmPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          value={confirmPassword}
                          onChange={(e) => {
                            setConfirmPassword(e.target.value);
                            if (errors.confirmPassword) setErrors(prev => ({ ...prev, confirmPassword: undefined }));
                          }}
                          onFocus={() => setFocusedField("confirmPassword")}
                          onBlur={() => setFocusedField(null)}
                          required
                          placeholder="••••••••"
                          className={`w-full pl-9 pr-10 py-2.5 bg-slate-50 dark:bg-slate-950 border text-slate-900 dark:text-white rounded-xl text-xs transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none ${
                            errors.confirmPassword 
                              ? "border-red-500 dark:border-red-500/70 focus:ring-2 focus:ring-red-500/20" 
                              : focusedField === "confirmPassword"
                                ? "border-indigo-500 ring-2 ring-indigo-500/20 dark:border-indigo-400" 
                                : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors focus:outline-none"
                        >
                          {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      
                      {/* Confirm Validation Error */}
                      <AnimatePresence>
                        {errors.confirmPassword && (
                          <motion.p
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            className="text-[10px] text-red-500 dark:text-red-400 flex items-center gap-1 pt-1 font-medium"
                          >
                            <AlertCircle className="w-3 h-3 flex-shrink-0" />
                            {errors.confirmPassword}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Agree Terms Checkbox */}
                    <div className="space-y-1">
                      <div className="flex items-start">
                        <input
                          id="agreeTerms"
                          type="checkbox"
                          checked={agreeTerms}
                          onChange={(e) => {
                            setAgreeTerms(e.target.checked);
                            if (errors.agreeTerms) setErrors(prev => ({ ...prev, agreeTerms: undefined }));
                          }}
                          className="w-4 h-4 mt-0.5 rounded border-slate-300 dark:border-slate-800 text-indigo-650 bg-slate-50 dark:bg-slate-950 focus:ring-indigo-500 focus:ring-offset-0 transition-colors"
                        />
                        <label 
                          htmlFor="agreeTerms" 
                          className="ml-2 text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 leading-snug cursor-pointer select-none"
                        >
                          {language === "en" ? (
                            <>
                              I authorize secure profile initialization and agree to the{" "}
                              <span className="text-indigo-650 dark:text-indigo-400 hover:underline cursor-pointer font-semibold">Terms of Service</span>{" "}
                              and{" "}
                              <span className="text-indigo-650 dark:text-indigo-400 hover:underline cursor-pointer font-semibold">Privacy Agreement</span>.
                            </>
                          ) : (
                            <>
                              أوافق على تهيئة حسابي الشخصي المشفر وأوافق على{" "}
                              <span className="text-indigo-650 dark:text-indigo-400 hover:underline cursor-pointer font-semibold">شروط الخدمة</span>{" "}
                              و{" "}
                              <span className="text-indigo-650 dark:text-indigo-400 hover:underline cursor-pointer font-semibold">اتفاقية الخصوصية</span>.
                            </>
                          )}
                        </label>
                      </div>

                      {/* Terms validation error */}
                      <AnimatePresence>
                        {errors.agreeTerms && (
                          <motion.p
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            className="text-[10px] text-red-500 dark:text-red-400 flex items-center gap-1 pt-1 font-medium"
                          >
                            <AlertCircle className="w-3 h-3 flex-shrink-0" />
                            {errors.agreeTerms}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Submission Button */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={`w-full py-3 px-4 rounded-2xl font-bold text-xs tracking-wide shadow-lg text-white transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 flex items-center justify-center gap-2 group overflow-hidden relative ${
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
                          <span className="font-semibold uppercase tracking-wider text-[10px]">
                            {language === "en" ? "Preparing Sandbox Profile..." : "جاري تهيئة الحساب الآمن..."}
                          </span>
                        </div>
                      ) : (
                        <>
                          <span>{language === "en" ? "Create Account & Start Learning" : "إنشاء حساب وبدء الدراسة"}</span>
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform rtl:rotate-180" />
                        </>
                      )}
                    </button>

                  </form>

                  {/* Divider */}
                  <div className="relative py-1 flex items-center justify-center">
                    <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
                    <span className="absolute bg-white dark:bg-[#111827] px-4 text-[10px] font-bold text-slate-400 dark:text-slate-650 tracking-wider uppercase font-mono transition-colors">
                      {language === "en" ? "OR SIGN UP WITH" : "أو سجل بواسطة"}
                    </span>
                  </div>

                  {/* OAuth button grid */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleOAuthClick("Google")}
                      className="flex items-center justify-center gap-2 py-2.5 px-3 border border-slate-200 dark:border-slate-800 rounded-2xl text-[11px] font-bold text-slate-700 dark:text-slate-300 bg-white/50 dark:bg-slate-950/20 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <Chrome className="w-3.5 h-3.5 text-red-500" />
                      <span>Google</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOAuthClick("GitHub")}
                      className="flex items-center justify-center gap-2 py-2.5 px-3 border border-slate-200 dark:border-slate-800 rounded-2xl text-[11px] font-bold text-slate-700 dark:text-slate-300 bg-white/50 dark:bg-slate-950/20 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <Github className="w-3.5 h-3.5 text-slate-900 dark:text-white" />
                      <span>GitHub</span>
                    </button>
                  </div>

                  {/* Switch to Sign In */}
                  <div className="text-center pt-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {language === "en" ? "Already have an account?" : "هل لديك حساب بالفعل؟"}{" "}
                      <button
                        onClick={() => navigateTo("login")}
                        className="font-bold text-indigo-650 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors focus:outline-none hover:underline"
                      >
                        {language === "en" ? "Sign In" : "تسجيل الدخول"}
                      </button>
                    </p>
                  </div>

                </motion.div>
              ) : (
                /* Success Screen Transition */
                <motion.div
                  key="signup-success-step"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center py-6 space-y-6 flex flex-col items-center justify-center"
                >
                  {/* Decorative Glowing Sphere */}
                  <div className="relative">
                    <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-xl animate-pulse" />
                    <div className="w-16 h-16 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 relative z-10">
                      <ShieldCheck className="w-8 h-8" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xl font-display font-extrabold text-slate-950 dark:text-white tracking-tight">
                      {language === "en" ? "Registration Submitted" : "تم إرسال طلب التسجيل"}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed mx-auto">
                      {language === "en" 
                        ? "Thank you for choosing StudyGen Pro. The production environment gateway has securely logged your micro-enrollment request." 
                        : "شكرًا لاختيارك ستادي جين برو. قامت بوابة بيئة الإنتاج بتسجيل طلب اشتراكك المصغر بأمان."}
                    </p>
                  </div>

                  {/* Action redirect button */}
                  <button
                    onClick={() => navigateTo("login")}
                    className="w-full py-3 bg-indigo-650 hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white rounded-2xl text-xs font-bold tracking-wide transition-all shadow-lg hover:shadow-indigo-500/10 flex items-center justify-center gap-1.5 active:scale-[0.98]"
                  >
                    <span>{language === "en" ? "Return to Sign In" : "العودة لتسجيل الدخول"}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </button>

                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                    {language === "en" ? "GATEWAY STATUS: STANDBY" : "حالة البوابة: الاستعداد التام"}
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
