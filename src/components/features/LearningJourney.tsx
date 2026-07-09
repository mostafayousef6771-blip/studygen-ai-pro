import React from "react";
import { useLanguage } from "../../providers/LanguageProvider";
import { useRouter } from "../../providers/RouterProvider";
import { useToast } from "../../providers/ToastProvider";
import { 
  UserPlus, 
  UploadCloud, 
  Cpu, 
  FileText, 
  HelpCircle, 
  Award, 
  Layers, 
  Calendar, 
  BarChart3, 
  ArrowRight,
  Sparkles
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "../foundation/UiComponents";

interface WorkflowStep {
  number: number;
  icon: React.ReactNode;
  color: string;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
}

export function LearningJourney() {
  const { language } = useLanguage();
  const { navigateTo } = useRouter();
  const { showToast } = useToast();
  const prefersReducedMotion = useReducedMotion();

  const steps: WorkflowStep[] = [
    {
      number: 1,
      icon: <UserPlus className="w-5 h-5" />,
      color: "from-blue-500 to-indigo-500",
      titleEn: "Create your account",
      titleAr: "أنشئ حسابك",
      descEn: "Sign up securely in seconds. Establish your personal profile to start your custom educational space.",
      descAr: "سجل مجاناً وثبّت ملفك الدراسي الشخصي للبدء فوراً في تنظيم بيئتك التعليمية المخصصة."
    },
    {
      number: 2,
      icon: <UploadCloud className="w-5 h-5" />,
      color: "from-indigo-500 to-violet-500",
      titleEn: "Upload study materials",
      titleAr: "حمّل موادك الدراسية",
      descEn: "Drag and drop text, outlines, books, or notes. Build your dedicated knowledge bases.",
      descAr: "اسحب وأسقط مذكراتك ومحاضراتك ومستنداتك لبناء قاعدة معرفة متكاملة ومرتبة."
    },
    {
      number: 3,
      icon: <Cpu className="w-5 h-5" />,
      color: "from-violet-500 to-purple-500",
      titleEn: "AI analyzes your content",
      titleAr: "تحليل المحتوى ذكياً",
      descEn: "Our cognitive semantic engine parses paragraphs, extracts concepts, and indexes definitions.",
      descAr: "يقوم محركنا الإدراكي بتحليل النصوص وتفكيك الأفكار وبناء فهرس دلالي شامل للمصطلحات."
    },
    {
      number: 4,
      icon: <FileText className="w-5 h-5" />,
      color: "from-purple-500 to-pink-500",
      titleEn: "Generate summaries",
      titleAr: "توليد ملخصات تفاعلية",
      descEn: "Synthesize hundreds of pages into dense outlines highlighting vital concepts and formulas.",
      descAr: "كثف مئات الأوراق والمراجع الأكاديمية الطويلة إلى مخططات دراسية مركزة ومترابطة."
    },
    {
      number: 5,
      icon: <HelpCircle className="w-5 h-5" />,
      color: "from-pink-500 to-rose-500",
      titleEn: "Generate explanations",
      titleAr: "طلب شروحات مبسطة",
      descEn: "Break down intricate syntax or formulas. Ask the AI to elaborate using real-world analogies.",
      descAr: "فكك وفصّل الأجزاء الصعبة والمستغلقة واحصل على أمثلة وتشبيهات توضيحية فورية."
    },
    {
      number: 6,
      icon: <Award className="w-5 h-5" />,
      color: "from-rose-500 to-orange-500",
      titleEn: "Generate quizzes",
      titleAr: "صياغة اختبارات مخصصة",
      descEn: "Create multiple-choice or short-answer exams to challenge your active recall retention.",
      descAr: "أنشئ تقييمات واختبارات قياس ذكية لقياس مدى تذكرك وتدريب ذاكرتك بأساليب علمية."
    },
    {
      number: 7,
      icon: <Layers className="w-5 h-5" />,
      color: "from-orange-500 to-amber-500",
      titleEn: "Create flashcards",
      titleAr: "تصميم بطاقات تعليمية",
      descEn: "Build comprehensive deck series synchronizing cards with spaced-repetition metrics.",
      descAr: "صمم بطاقات استذكار ديناميكية تعمل بالتكامل مع خوارزميات التكرار المتباعد."
    },
    {
      number: 8,
      icon: <Calendar className="w-5 h-5" />,
      color: "from-amber-500 to-emerald-500",
      titleEn: "Build study plans",
      titleAr: "بناء خطط دراسية",
      descEn: "Design robust calendars mapping deadlines, session durations, and goal priority lists.",
      descAr: "نظم وقتك بجدول زمني يوازن بين فترات المذاكرة النشطة ومواعيد امتحاناتك بدقة."
    },
    {
      number: 9,
      icon: <BarChart3 className="w-5 h-5" />,
      color: "from-emerald-500 to-teal-500",
      titleEn: "Track your learning progress",
      titleAr: "تتبع مستوى تقدمك",
      descEn: "Monitor coverages, session milestones, and quiz scores through real clinical analytics.",
      descAr: "راقب درجاتك ومعدل مراجعتك للمواد بشكل مرئي بالكامل دون أي تقديرات عشوائية."
    }
  ];

  const handleStartJourney = () => {
    navigateTo("dashboard");
    showToast(
      language === "en" 
        ? "Entering the study environment dashboard. Happy learning!" 
        : "جاري الدخول إلى لوحة التحكم التعليمية. نتمنى لك دراسة مثمرة!", 
      "success"
    );
  };

  return (
    <section 
      id="how-it-works"
      className="relative py-20 sm:py-24 lg:py-28 overflow-hidden border-t border-slate-200/55 dark:border-slate-900/50"
      aria-label="StudyGen AI Pro Learning Journey"
    >
      
      {/* BACKGROUND GRAPHICS */}
      <div className="absolute inset-0 -z-10 pointer-events-none" aria-hidden="true">
        <div className="absolute top-[20%] left-[10%] w-[400px] h-[400px] rounded-full bg-indigo-500/5 dark:bg-indigo-650/5 blur-3xl" />
        <div className="absolute bottom-[20%] right-[10%] w-[400px] h-[400px] rounded-full bg-purple-500/5 dark:bg-purple-650/5 blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* SECTION HEADER */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-20 md:mb-24">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-indigo-200/50 dark:border-indigo-900/40 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 font-mono text-[10px] font-bold uppercase tracking-widest">
            <Sparkles className="w-3 h-3 text-indigo-500" />
            <span>{language === "en" ? "Interactive Workflow" : "مسار العمل الدراسي"}</span>
          </div>
          
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight text-slate-900 dark:text-white">
            {language === "en" ? "Your Path to Academic Excellence" : "رحلتك المتكاملة نحو التفوق الدراسي"}
          </h2>
          
          <p className="text-base text-slate-500 dark:text-slate-400 max-w-2xl mx-auto font-normal">
            {language === "en" 
              ? "See how StudyGen AI Pro transforms raw materials into structured active-recall workspaces in nine simple, scientifically proven steps."
              : "تعرف على كيفية تحويل المواد الدراسية الخام إلى مساحات عمل معرفية نشطة في تسع خطوات علمية مدروسة."}
          </p>
        </div>

        {/* TIMELINE WRAPPER */}
        <div className="relative">
          
          {/* Central Line Connector for desktop/tablet, left aligned for mobile */}
          <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-0.5 -translate-x-1/2 bg-gradient-to-b from-indigo-500/20 via-purple-500/20 to-teal-500/20 pointer-events-none" />

          {/* TIMELINE ITEMS */}
          <div className="space-y-16 md:space-y-20 relative z-10">
            {steps.map((step, idx) => {
              const isEven = idx % 2 === 0;
              const stepTitle = language === "en" ? step.titleEn : step.titleAr;
              const stepDesc = language === "en" ? step.descEn : step.descAr;

              return (
                <div 
                  key={step.number}
                  className={`flex flex-col md:flex-row items-stretch ${isEven ? "md:flex-row-reverse" : ""}`}
                >
                  
                  {/* Left / Right Card Area */}
                  <div className="w-full md:w-[calc(50%-2rem)] flex flex-col justify-center">
                    <motion.div
                      initial={{ opacity: 0, x: isEven ? 30 : -30 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ duration: 0.6, type: "spring", stiffness: 70 }}
                      className="group relative rounded-2xl border border-slate-200/60 dark:border-slate-800/40 bg-white/50 dark:bg-slate-950/40 backdrop-blur-md hover:bg-white/85 dark:hover:bg-slate-950/65 transition-all duration-300 p-6 md:p-7 shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 focus-within:ring-2 focus-within:ring-indigo-500/50 overflow-hidden"
                    >
                      {/* Gradient border glow */}
                      <div className="absolute inset-0 -z-10 bg-gradient-to-tr from-indigo-500/0 to-indigo-500/0 group-hover:from-indigo-500/5 group-hover:to-purple-500/5 transition-all duration-500" />
                      
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          {/* Step Badge */}
                          <span className={`inline-flex items-center justify-center text-xs font-mono font-bold w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400`}>
                            {step.number}
                          </span>
                          
                          {/* Step Title */}
                          <h3 className="text-lg font-bold font-display text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                            {stepTitle}
                          </h3>
                        </div>

                        {/* Description */}
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
                          {stepDesc}
                        </p>
                      </div>
                    </motion.div>
                  </div>

                  {/* CENTRAL CIRCLE TIMELINE POINT */}
                  <div className="absolute left-6 md:left-1/2 -translate-x-1/2 flex items-center justify-center z-20 mt-4 md:mt-0 md:top-1/2 md:-translate-y-1/2">
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: 0.1 }}
                      className={`w-11 h-11 rounded-full bg-gradient-to-tr ${step.color} text-white flex items-center justify-center shadow-lg shadow-indigo-600/10 border-4 border-slate-50 dark:border-slate-950 group-hover:scale-110 transition-transform duration-300`}
                    >
                      {step.icon}
                    </motion.div>
                  </div>

                  {/* Empty Spacer Area on opposite side */}
                  <div className="hidden md:block w-[calc(50%-2rem)]" />

                </div>
              );
            })}
          </div>

        </div>

        {/* BOTTOM PREMIUM CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mt-24 md:mt-28 relative rounded-3xl border border-indigo-200/50 dark:border-indigo-900/40 bg-gradient-to-tr from-white/70 via-indigo-50/20 to-white/70 dark:from-slate-950/70 dark:via-indigo-950/20 dark:to-slate-950/70 backdrop-blur-md p-8 md:p-12 text-center max-w-4xl mx-auto shadow-2xl overflow-hidden group"
        >
          {/* Subtle Ambient Radial Light */}
          <div className="absolute inset-0 -z-10 bg-gradient-to-tr from-indigo-500/0 via-indigo-500/5 to-purple-500/5 pointer-events-none" />

          <div className="max-w-2xl mx-auto space-y-6 md:space-y-8 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-indigo-200/55 dark:border-indigo-900/55 bg-indigo-500/5 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-display font-bold text-xs">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>{language === "en" ? "Ready to Master Your Subjects?" : "هل أنت مستعد للتفوق الدراسي الأكاديمي؟"}</span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight text-slate-900 dark:text-white">
              {language === "en" 
                ? "Begin Your Cognitive Learning Experience Today" 
                : "ابدأ تجربتك التعليمية الإدراكية المتكاملة اليوم"}
            </h3>

            <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 font-normal leading-relaxed">
              {language === "en" 
                ? "Unlock unlimited access to the secure sandbox ecosystem containing active recall quizzes, interactive explanations, spaced-repetition decks, and dynamic calendar plans."
                : "افتح وصولاً غير محدود إلى لوحة التحكم التعليمية الآمنة لستادي جين برو والتي تحتوي على اختبارات الاسترجاع النشط، شروحات الذكاء الاصطناعي، وجداول التكرار المتباعد المخصصة."}
            </p>

            <div className="pt-2">
              <Button
                variant="primary"
                size="lg"
                onClick={handleStartJourney}
                className="w-full sm:w-auto text-sm sm:text-base font-bold bg-indigo-650 hover:bg-indigo-600 text-white shadow-lg shadow-indigo-600/15 justify-center py-3 px-8 group"
                aria-label={language === "en" ? "Start Learning Now" : "ابدأ رحلة التعلم الآن"}
                rightIcon={
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                }
              >
                {language === "en" ? "Start Learning Now" : "ابدأ رحلة التعلم الآن"}
              </Button>
            </div>
          </div>
        </motion.div>

      </div>

    </section>
  );
}
