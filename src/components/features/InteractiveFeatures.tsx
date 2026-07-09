import React, { useState } from "react";
import { useLanguage } from "../../providers/LanguageProvider";
import { useRouter } from "../../providers/RouterProvider";
import { useToast } from "../../providers/ToastProvider";
import { 
  MessageSquare, 
  BookOpen, 
  FileText, 
  HelpCircle, 
  Award, 
  Layers, 
  Calendar, 
  BarChart3, 
  History, 
  ArrowRight,
  Sparkles,
  X,
  Play
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Button } from "../foundation/UiComponents";

interface FeatureDetail {
  id: string;
  icon: React.ReactNode;
  color: string;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  targetView: "dashboard" | "chat" | "summaries" | "quizzes" | "flashcards" | "study-plans";
  longDescEn: string;
  longDescAr: string;
}

export function InteractiveFeatures() {
  const { language, dir } = useLanguage();
  const { navigateTo } = useRouter();
  const { showToast } = useToast();
  const prefersReducedMotion = useReducedMotion();

  // Active feature for the detailed "Learn More" popover modal
  const [selectedFeature, setSelectedFeature] = useState<FeatureDetail | null>(null);

  const features: FeatureDetail[] = [
    {
      id: "ai-assistant",
      icon: <MessageSquare className="w-6 h-6" />,
      color: "from-blue-500 to-indigo-500",
      titleEn: "AI Assistant",
      titleAr: "المساعد الذكي",
      descEn: "Engage in direct cognitive study dialogues. Chat with intelligent tutor models tailored to your course material.",
      descAr: "تفاعل في حوارات دراسية معرفية مباشرة. تحدث مع معلم افتراضي مخصص لموادك الدراسية.",
      targetView: "chat",
      longDescEn: "Our Next-Gen AI Assistant functions as a personalized, always-available private tutor. It adapts to your learning pace, answers complex conceptual questions, and helps clarify difficult topics using advanced pedagogical dialogue models.",
      longDescAr: "يعمل مساعدنا الذكي كمعلم خصوصي شخصي ومتاح دائماً. يتكيف مع سرعة تعلمك، ويجيب على الأسئلة المفاهيمية المعقدة، ويساعد في توضيح المواضيع الصعبة باستخدام نماذج حوار تربوية متقدمة."
    },
    {
      id: "knowledge-base",
      icon: <BookOpen className="w-6 h-6" />,
      color: "from-indigo-500 to-purple-500",
      titleEn: "Knowledge Base",
      titleAr: "قاعدة المعرفة",
      descEn: "Consolidate textbooks, study guides, and notes. Instantly parse complex files to prepare files for intelligent processing.",
      descAr: "دمج الكتب المدرسية وأدلة الدراسة والملاحظات. تحليل الملفات المعقدة فوراً لتجهيزها للمعالجة الذكية.",
      targetView: "dashboard",
      longDescEn: "The central nervous system of your academic workflow. Upload PDFs, markdown text, or web links to build unified study spaces. The underlying semantic engine maps keywords and tags across all documents for seamless discovery.",
      longDescAr: "الجهاز العصبي المركزي لتدفق عملك الأكاديمي. قم بتحميل ملفات PDF أو النصوص أو روابط الويب لبناء مساحات دراسية موحدة. يربط المحرك الدلالي الكلمات المفتاحية والعلامات عبر جميع المستندات."
    },
    {
      id: "smart-summary",
      icon: <FileText className="w-6 h-6" />,
      color: "from-purple-500 to-pink-500",
      titleEn: "Smart Summary",
      titleAr: "الملخص الذكي",
      descEn: "Synthesize hundreds of pages in seconds. Extract core concepts, dynamic lists, and quick-reading study outlines.",
      descAr: "تلخيص مئات الصفحات في ثوانٍ معدودة. استخلص المفاهيم الأساسية، القوائم الديناميكية، والمخططات الدراسية السريعة.",
      targetView: "summaries",
      longDescEn: "Condense long academic texts into high-density active outlines. Our cognitive summarization algorithm highlights vital formulas, key terminology, and chapter action items so you can capture essential takeaways instantly.",
      longDescAr: "كثف النصوص الأكاديمية الطويلة إلى مخططات نشطة عالية الكثافة. يبرز خوارزمية التلخيص الإدراكي لدينا الصيغ الحيوية والمصطلحات الرئيسية والنقاط المهمة لتلتقط الأساسيات فوراً."
    },
    {
      id: "ai-explain",
      icon: <HelpCircle className="w-6 h-6" />,
      color: "from-pink-500 to-rose-500",
      titleEn: "AI Explain",
      titleAr: "الشرح بالذكاء الاصطناعي",
      descEn: "Break down intricate formulas, syntax, or ideas. Get tailored context, analogies, and step-by-step explanations.",
      descAr: "تبسيط الصيغ المعقدة أو الأكواد أو الأفكار الوعرة. احصل على سياق مخصص، وتشبيهات توضيحية، وشروحات تفصيلية.",
      targetView: "chat",
      longDescEn: "Stuck on a specific sentence, math formula, or programmatic concept? Use AI Explain to unpack step-by-step reasoning. Choose your clarity level from 'Explain like I'm 5' to professional peer-review depth.",
      longDescAr: "هل أنت عالق في جملة معينة أو صيغة رياضية أو مفهوم برمجى؟ استخدم ميزة الشرح بالذكاء الاصطناعي لتفكيك التفكير خطوة بخطوة. اختر مستوى الوضوح من المبتدئ إلى الاحترافي الأكاديمي."
    },
    {
      id: "quiz-generator",
      icon: <Award className="w-6 h-6" />,
      color: "from-rose-500 to-orange-500",
      titleEn: "Quiz Generator",
      titleAr: "منشئ الاختبارات",
      descEn: "Formulate custom testing papers from materials. Challenge yourself with multi-format retrieval quizzes.",
      descAr: "صياغة اختبارات مخصصة من موادك التعليمية. اختبر نفسك بأسئلة متعددة الأشكال لتحفيز الاسترجاع.",
      targetView: "quizzes",
      longDescEn: "Practice active recall with dynamically generated quizzes. Generates multiple-choice, true/false, and short-answer prompts directly tied to your custom knowledge bases. Tracks progress automatically to reinforce cognitive retention.",
      longDescAr: "مارس الاسترجاع النشط من خلال اختبارات يتم إنشاؤها ديناميكياً. يدعم الخيارات المتعددة والصواب/الخطأ والإجابات القصيرة المرتبطة مباشرة بموادك، مع تتبع درجاتك لترسيخ الذاكرة."
    },
    {
      id: "flashcards",
      icon: <Layers className="w-6 h-6" />,
      color: "from-amber-500 to-yellow-500",
      titleEn: "Flashcards",
      titleAr: "البطاقات التعليمية",
      descEn: "Review terminology and formulas. Synthesize deck sets connected with spaced-repetition algorithms.",
      descAr: "راجع المصطلحات والصيغ الرياضية. صمم مجموعات بطاقات متكاملة تعتمد على خوارزميات التكرار المتباعد.",
      targetView: "flashcards",
      longDescEn: "Optimize your study schedules with intelligent flashcard decks. Utilizing spacing algorithms inspired by the Ebbinghaus forgetting curve, the platform resurfaces cards right when they are about to slip from your active recall.",
      longDescAr: "حسّن جدول دراستك ببطاقات تعليمية ذكية. باستخدام خوارزميات مستوحاة من منحنى النسيان لإيبنغهاوس، تعرض المنصة البطاقات مجدداً في اللحظة المناسبة تماماً قبل نسيانها."
    },
    {
      id: "study-planner",
      icon: <Calendar className="w-6 h-6" />,
      color: "from-emerald-500 to-teal-500",
      titleEn: "Study Planner",
      titleAr: "مخطط الدراسة",
      descEn: "Map out personalized learning milestones. Balance subjects, deadlines, and active study hours seamlessly.",
      descAr: "خطط لمحطات التعلم المخصصة الخاصة بك. وازن بين المواد، والمواعيد النهائية، وساعات المذاكرة النشطة بسلاسة.",
      targetView: "study-plans",
      longDescEn: "Formulate a personalized academic blueprint. Define your examination targets, study availability, and module priorities, then watch the AI schedule optimized daily sessions designed to prevent last-minute cramming.",
      longDescAr: "صغ مخططاً أكاديمياً شخصياً متكاملاً. حدد أهداف امتحاناتك، وأوقات فراغك، وأولويات المواد، ثم شاهد الذكاء الاصطناعي يوزع جلسات المذاكرة اليومية لتجنب التراكم وضغوط اللحظات الأخيرة."
    },
    {
      id: "analytics",
      icon: <BarChart3 className="w-6 h-6" />,
      color: "from-teal-500 to-cyan-500",
      titleEn: "Analytics",
      titleAr: "التحليلات الذكية",
      descEn: "Inspect subject coverage, quiz scores, and session lengths. Target knowledge gaps with micro insights.",
      descAr: "تفحص مستوى تغطية المواد، درجات الاختبارات، وأوقات الجلسات. استهدف فجوات المعرفة برؤى دقيقة.",
      targetView: "dashboard",
      longDescEn: "Gain full visibility into your progress. Beautiful data visualizations highlight your retention strengths and pinpoint subject-matter blindspots. No estimation - just precise telemetry mapped to cognitive-science frameworks.",
      longDescAr: "احصل على رؤية كاملة لمدى تقدمك الدراسي. تبرز التحليلات البيانية نقاط قوتك في الحفظ وتحدد بدقة الثغرات المعرفية، لتذاكر بذكاء دون تخمين بناءً على معايير العلوم الإدراكية."
    },
    {
      id: "study-history",
      icon: <History className="w-6 h-6" />,
      color: "from-cyan-500 to-blue-500",
      titleEn: "Study History",
      titleAr: "سجل الدراسة",
      descEn: "Revisit past chats, generated decks, and quizzes. Re-engage historic workspaces to resume progress.",
      descAr: "راجع محادثاتك السابقة، بطاقاتك المنشأة، واختباراتك. أعد فتح مساحات العمل القديمة لمتابعة تقدمك.",
      targetView: "dashboard",
      longDescEn: "Never lose a moment of inspiration. Review a comprehensive interactive chronicle of your past learning journeys. Jump straight back into specific workspace contexts with all active recall parameters preserved.",
      longDescAr: "لا تفقد أبداً لحظة إلهام واحدة. راجع سجلاً تفاعلياً شاملاً لرحلات تعلمك السابقة. عد مباشرة إلى سياقات مساحات العمل المخصصة مع الحفاظ على جميع إعدادات الاسترجاع والتقدم."
    }
  ];

  const handleLaunchModule = (view: typeof features[number]["targetView"]) => {
    setSelectedFeature(null);
    navigateTo(view);
    showToast(
      language === "en" 
        ? `Launching ${view} workspace...` 
        : `جاري تشغيل مساحة عمل ${view}...`, 
      "success"
    );
  };

  return (
    <section 
      id="features"
      className="relative py-20 sm:py-24 lg:py-28 overflow-hidden border-t border-slate-200/55 dark:border-slate-900/50"
      aria-label="StudyGen AI Pro Features"
    >
      
      {/* BACKGROUND LAYER: Warm, soft radial glow in the center-right to avoid distractions */}
      <div className="absolute inset-0 -z-10 pointer-events-none" aria-hidden="true">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-indigo-500/5 dark:bg-indigo-650/5 blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* SECTION HEADER */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16 md:mb-20">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-indigo-200/50 dark:border-indigo-900/40 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 font-mono text-[10px] font-bold uppercase tracking-widest">
            <Sparkles className="w-3 h-3 text-indigo-500" />
            <span>{language === "en" ? "Real Core Capabilities" : "القدرات الحقيقية للمنصة"}</span>
          </div>
          
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight text-slate-900 dark:text-white">
            {language === "en" ? "Engineered for Cognitive Mastery" : "مصممة خصيصاً للتمكن الإدراكي والمعرفي"}
          </h2>
          
          <p className="text-base text-slate-500 dark:text-slate-400 max-w-2xl mx-auto font-normal">
            {language === "en" 
              ? "Discover the actual modules integrated into your StudyGen AI Pro environment. No simulations - real, interactive study workspaces built on modern cognitive models."
              : "اكتشف الوحدات الحقيقية المتكاملة في بيئة ستادي جين برو. لا توجد محاكاة وهمية - مساحات دراسة حقيقية وتفاعلية بالكامل مبنية على العلوم الإدراكية."}
          </p>
        </div>

        {/* FEATURES RESPONSIVE GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {features.map((feature, idx) => {
            const title = language === "en" ? feature.titleEn : feature.titleAr;
            const desc = language === "en" ? feature.descEn : feature.descAr;

            return (
              <motion.div
                key={feature.id}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: idx * 0.05 }}
                className="group relative rounded-2xl border border-slate-200/60 dark:border-slate-800/40 bg-white/50 dark:bg-slate-950/40 backdrop-blur-md hover:bg-white/80 dark:hover:bg-slate-950/65 transition-all duration-300 p-6 md:p-7 flex flex-col justify-between items-start text-start shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 focus-within:ring-2 focus-within:ring-indigo-500/50 overflow-hidden"
              >
                
                {/* Gradient Border Hover Glow Effect */}
                <div className="absolute inset-0 -z-10 bg-gradient-to-tr from-indigo-500/0 via-indigo-500/0 to-indigo-500/0 group-hover:from-indigo-500/5 group-hover:to-purple-500/5 transition-all duration-500" />
                
                <div className="space-y-4 w-full">
                  {/* Icon Area */}
                  <div className={`p-3 rounded-xl bg-gradient-to-tr ${feature.color} text-white shadow-md shadow-indigo-600/10 group-hover:scale-110 transition-transform duration-300 inline-flex`}>
                    {feature.icon}
                  </div>

                  {/* Title & Description */}
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold font-display text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
                      {desc}
                    </p>
                  </div>
                </div>

                {/* Learn More Interactive Indicator */}
                <button
                  onClick={() => setSelectedFeature(feature)}
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 group/btn focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded p-0.5"
                  aria-label={`${language === "en" ? "Learn more about" : "تعرف على المزيد حول"} ${title}`}
                >
                  <span>{language === "en" ? "Learn More" : "تعرف على المزيد"}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-1 rtl:group-hover/btn:-translate-x-1" />
                </button>

              </motion.div>
            );
          })}
        </div>

      </div>

      {/* DETAILED DIALOG MODAL / OVERLAY FOR LEARN MORE */}
      <AnimatePresence>
        {selectedFeature && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Backdrop Blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedFeature(null)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
              aria-hidden="true"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              role="dialog"
              aria-modal="true"
              aria-label={language === "en" ? selectedFeature.titleEn : selectedFeature.titleAr}
              className={`relative w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-950 p-6 sm:p-8 shadow-2xl z-50 text-start flex flex-col gap-6
                ${dir === "rtl" ? "font-sans" : "font-sans"}`}
            >
              
              {/* Close Button */}
              <button
                onClick={() => setSelectedFeature(null)}
                className="absolute top-4 sm:top-5 right-4 sm:right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                aria-label={language === "en" ? "Close dialog" : "إغلاق النافذة"}
              >
                <X className="w-5 h-5" />
              </button>

              {/* Header Details */}
              <div className="flex items-center gap-4 border-b border-slate-100 dark:border-slate-900 pb-5">
                <div className={`p-3.5 rounded-xl bg-gradient-to-tr ${selectedFeature.color} text-white shadow-lg`}>
                  {selectedFeature.icon}
                </div>
                <div>
                  <h3 className="text-xl font-bold font-display text-slate-900 dark:text-white">
                    {language === "en" ? selectedFeature.titleEn : selectedFeature.titleAr}
                  </h3>
                  <span className="text-[10px] font-mono font-bold text-indigo-500 uppercase tracking-widest mt-0.5 block">
                    {language === "en" ? "Interactive Study Module" : "وحدة دراسية تفاعلية"}
                  </span>
                </div>
              </div>

              {/* Extended Long Description */}
              <div className="space-y-4">
                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                  {language === "en" ? selectedFeature.longDescEn : selectedFeature.longDescAr}
                </p>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-150 dark:border-slate-800/60 flex items-center gap-3">
                  <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-650 dark:text-indigo-400">
                    <Sparkles className="w-4 h-4 animate-pulse" />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    {language === "en"
                      ? "Fully integrated. Launching this module connects directly to your secure sandboxed workspace."
                      : "متكاملة تماماً. تشغيل هذه الوحدة يربطك مباشرة بمساحة عملك المؤمنة."}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row items-center gap-3 sm:justify-end pt-2 border-t border-slate-100 dark:border-slate-900">
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => setSelectedFeature(null)}
                  className="w-full sm:w-auto text-xs font-bold"
                >
                  {language === "en" ? "Close Details" : "إغلاق التفاصيل"}
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => handleLaunchModule(selectedFeature.targetView)}
                  className="w-full sm:w-auto text-xs font-bold bg-indigo-650 hover:bg-indigo-600 text-white shadow-md justify-center"
                  leftIcon={<Play className="w-3.5 h-3.5" />}
                >
                  {language === "en" ? "Launch Study Module" : "تشغيل وحدة الدراسة"}
                </Button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </section>
  );
}
