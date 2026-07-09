import React, { useState, useMemo } from "react";
import { useLanguage } from "../../providers/LanguageProvider";
import { useRouter } from "../../providers/RouterProvider";
import { useToast } from "../../providers/ToastProvider";
import { 
  Search, 
  ChevronDown, 
  HelpCircle, 
  BookOpen, 
  Sparkles, 
  ArrowRight,
  Info,
  Lock,
  Globe,
  Settings,
  Laptop
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { Button } from "../foundation/UiComponents";

interface FaqItem {
  id: string;
  categoryEn: string;
  categoryAr: string;
  questionEn: string;
  questionAr: string;
  answerEn: string;
  answerAr: string;
  icon: React.ReactNode;
}

export function InteractiveFaq() {
  const { language } = useLanguage();
  const { navigateTo } = useRouter();
  const { showToast } = useToast();
  const prefersReducedMotion = useReducedMotion();

  const [searchQuery, setSearchQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>("faq-1");

  const faqs: FaqItem[] = [
    {
      id: "faq-1",
      categoryEn: "General",
      categoryAr: "عام",
      questionEn: "What is StudyGen AI Pro?",
      questionAr: "ما هو ستادي جين برو (StudyGen AI Pro)؟",
      answerEn: "StudyGen AI Pro is an intelligent, unified cognitive learning workspace designed to help students, researchers, and professionals process text material. It transforms textbooks, lectures, and documents into comprehensive learning hubs featuring active recall quizzes, customized summaries, smart explanations, spaced-repetition flashcards, and step-by-step study plans.",
      answerAr: "ستادي جين برو هي منصة ذكية موحدة لتنظيم ومذاكرة المواد الدراسية، مصممة لمساعدة الطلاب والباحثين والمهنيين على استيعاب المناهج بشكل أسرع. تقوم المنصة بتحويل الكتب والمستندات والمحاضرات إلى مساحات عمل تفاعلية تشتمل على اختبارات استرجاع نشط، ملخصات مركزة، شروح فورية، بطاقات استذكار، وخطط دراسية مخصصة.",
      icon: <HelpCircle className="w-4 h-4" />
    },
    {
      id: "faq-2",
      categoryEn: "Files",
      categoryAr: "الملفات",
      questionEn: "Which file types are supported?",
      questionAr: "ما هي أنواع الملفات المدعومة؟",
      answerEn: "You can upload digital textbook files, lecture notes, custom markdown documentation, and standard web links. Our system parses these raw materials dynamically to construct your isolated semantic workspace without compromising the underlying formatting or formulas.",
      answerAr: "يمكنك رفع ملفات الكتب الدراسية الرقمية، مذكرات المحاضرات، المستندات المكتوبة بصيغة Markdown، وروابط المواقع الإلكترونية. يقوم نظامنا بتحليل هذه الملفات ديناميكياً لتأسيس مساحة عمل ذكية مع الحفاظ التام على التنسيقات والصيغ الحيوية.",
      icon: <BookOpen className="w-4 h-4" />
    },
    {
      id: "faq-3",
      categoryEn: "AI Core",
      categoryAr: "الذكاء الاصطناعي",
      questionEn: "How does AI analyze my documents?",
      questionAr: "كيف يقوم الذكاء الاصطناعي بتحليل مستنداتي؟",
      answerEn: "When you upload materials, our semantic analyzer processes the text, maps central core topics, extracts key terminology, and isolates complex formulas. This indexing structure empowers you to immediately engage in tutor-guided dialogue, trigger custom flashcard decks, and formulate practice tests.",
      answerAr: "عند رفع المواد، يقوم المحلل الدلالي بمعالجة النصوص، ورسم خريطة بالمواضيع الأساسية، واستخلاص المصطلحات والمفاهيم الكبرى، وعزل الصيغ الرياضية المعقدة. يتيح لك هذا الفهرس التحاور فوراً مع المعلم الافتراضي، وتوليد بطاقات المراجعة، وصياغة اختبارات القياس المخصصة.",
      icon: <Sparkles className="w-4 h-4" />
    },
    {
      id: "faq-4",
      categoryEn: "Privacy",
      categoryAr: "الخصوصية",
      questionEn: "Is my data private?",
      questionAr: "هل بياناتي وموادي الدراسية آمنة وخاصة؟",
      answerEn: "Yes. Data privacy is a core architectural pillar of StudyGen AI Pro. Your uploaded study materials, personal active recall scores, generated flashcard decks, and workspace chats are kept securely in isolated local memory or private sandboxed structures. We do not sell or monetize your files.",
      answerAr: "نعم بالتأكيد. الخصوصية والأمان ركيزتان أساسيتان في تصميم ستادي جين برو. يتم الاحتفاظ بموادك الدراسية المرفوعة، درجات اختباراتك المخصصة، بطاقاتك التعليمية المنشأة، ومحادثاتك في ذاكرة محلية معزولة أو بيئة سحابية آمنة تماماً. نحن لا نقوم ببيع أو تسييل ملفاتك بأي شكل.",
      icon: <Lock className="w-4 h-4" />
    },
    {
      id: "faq-5",
      categoryEn: "Languages",
      categoryAr: "اللغات",
      questionEn: "Can I study in Arabic and English?",
      questionAr: "هل يمكنني الدراسة باللغتين العربية والإنجليزية؟",
      answerEn: "Absolutely. StudyGen AI Pro provides comprehensive, localized English and Arabic support across all interactive elements, system interfaces, workspace views, chatbot dialogues, generated test papers, and study schedules.",
      answerAr: "بالتأكيد. يوفر ستادي جين برو دعماً كاملاً وموطناً باللغتين العربية والإنجليزية في جميع الواجهات، مساحات العمل، شروح الذكاء الاصطناعي، اختبارات القياس، وجداول الاستذكار المخصصة.",
      icon: <Globe className="w-4 h-4" />
    },
    {
      id: "faq-6",
      categoryEn: "Quizzes",
      categoryAr: "الاختبارات",
      questionEn: "Does the platform generate quizzes automatically?",
      questionAr: "هل تقوم المنصة بإنشاء الاختبارات تلقائياً؟",
      answerEn: "Yes. Our cognitive testing system can instantly analyze any document inside your knowledge base to formulate multi-format quizzes—including multiple-choice, true/false, and short-answer prompts. You can take these practice exams as many times as you like to measure retention progress.",
      answerAr: "نعم. يستطيع نظام الاختبارات الإدراكي لدينا تحليل أي مستند في قاعدة معارفك فوراً لصياغة اختبارات متعددة الأنماط (خيارات متعددة، صواب وخطأ، أسئلة قصيرة). يمكنك خوض هذه الاختبارات التدريبية بلا حدود لتتبع نمو حفظك للمعلومات.",
      icon: <Settings className="w-4 h-4" />
    },
    {
      id: "faq-7",
      categoryEn: "Customization",
      categoryAr: "التخصيص",
      questionEn: "Can I edit AI-generated content?",
      questionAr: "هل يمكنني تعديل المحتوى الذي يتم إنشاؤه بالذكاء الاصطناعي؟",
      answerEn: "Yes. StudyGen AI Pro values student agency. You are in full control of your materials. You can easily edit generated study guides, modify quiz questions, refine flashcard answers, and adjust your tailored study schedules to perfectly fit your exam schedule.",
      answerAr: "نعم. يؤمن ستادي جين برو بتمكين الطالب بالكامل. أنت المتحكم الوحيد بموادك؛ إذ يمكنك بسهولة تعديل أدلة المذاكرة الملخصة، صياغة أسئلة اختباراتك المخصصة، تحديث إجابات البطاقات التعليمية، وتعديل جداول دراستك اليومية لتناسب مواعيدك.",
      icon: <Info className="w-4 h-4" />
    },
    {
      id: "faq-8",
      categoryEn: "Flashcards",
      categoryAr: "البطاقات",
      questionEn: "How are flashcards created?",
      questionAr: "كيف يتم إنشاء البطاقات التعليمية؟",
      answerEn: "Flashcards are generated dynamically from key concepts, definitions, and formulas found within your knowledge base documents. They are organized into decks and integrated with spaced-repetition algorithms to ensure you study term definitions exactly when you are about to forget them.",
      answerAr: "يتم إنشاء البطاقات التعليمية ديناميكياً من المفاهيم والتعاريف والصيغ الرياضية البارزة في مستنداتك المرفوعة. يتم فرزها وتنظيمها في مجموعات ذكية مدمجة بخوارزميات التكرار المتباعد لتراجع المعلومات في الوقت الأمثل تماماً.",
      icon: <Settings className="w-4 h-4" />
    },
    {
      id: "faq-9",
      categoryEn: "Export",
      categoryAr: "تصدير البيانات",
      questionEn: "Can I export my study materials?",
      questionAr: "هل يمكنني تصدير مواد ومخرجات الدراسة الخاصة بي؟",
      answerEn: "Yes. Your active summaries, flashcard review guides, and quiz statistics are fully exportable so you can carry your materials to offline printouts, secondary note systems, or physical review sessions.",
      answerAr: "نعم فعلاً. جميع ملخصاتك النشطة، أدلة مراجعة البطاقات، ونتائج اختباراتك قابلة للتصدير بالكامل لتتمكن من طباعتها أو نقلها إلى دفاتر مذكراتك الخارجية أو مراجعتها يدوياً.",
      icon: <BookOpen className="w-4 h-4" />
    },
    {
      id: "faq-10",
      categoryEn: "Devices",
      categoryAr: "الأجهزة",
      questionEn: "Which devices are supported?",
      questionAr: "ما هي الأجهزة التي تدعمها المنصة؟",
      answerEn: "StudyGen AI Pro features a fully responsive, adaptive design tailored for desktop workstations, high-productivity laptops, tablets, and mobile devices. You will experience zero features degradation or structural bottlenecks when switching between screens.",
      answerAr: "يتميز ستادي جين برو بتصميم متكامل متجاوب ومتكيف بالكامل مع أجهزة الكمبيوتر المكتبية، الحواسيب المحمولة، الألواح الذكية، والهواتف الجوالة. لن تشهد أي تراجع في الميزات أو الاختلافات الهيكلية عند الانتقال بين الشاشات.",
      icon: <Laptop className="w-4 h-4" />
    }
  ];

  // Filtering based on search query
  const filteredFaqs = useMemo(() => {
    if (!searchQuery.trim()) return faqs;
    const query = searchQuery.toLowerCase();
    return faqs.filter(item => {
      const qEn = item.questionEn.toLowerCase();
      const qAr = item.questionAr.toLowerCase();
      const aEn = item.answerEn.toLowerCase();
      const aAr = item.answerAr.toLowerCase();
      const catEn = item.categoryEn.toLowerCase();
      const catAr = item.categoryAr.toLowerCase();
      return qEn.includes(query) || qAr.includes(query) || aEn.includes(query) || aAr.includes(query) || catEn.includes(query) || catAr.includes(query);
    });
  }, [searchQuery]);

  const toggleAccordion = (id: string) => {
    setOpenId(prev => (prev === id ? null : id));
  };

  const handleStartStudying = () => {
    navigateTo("dashboard");
    showToast(
      language === "en" 
        ? "Accessing study dashboard workspace. Ready for success!" 
        : "الدخول إلى لوحة التحكم المخصصة للمذاكرة. مستعدون للنجاح!", 
      "success"
    );
  };

  return (
    <section 
      id="faq"
      className="relative py-20 sm:py-24 lg:py-28 overflow-hidden border-t border-slate-200/55 dark:border-slate-900/50"
      aria-label="Frequently Asked Questions"
    >
      
      {/* BACKGROUND GRAPHIC GLOW */}
      <div className="absolute inset-0 -z-10 pointer-events-none" aria-hidden="true">
        <div className="absolute bottom-[10%] left-[20%] w-[500px] h-[500px] rounded-full bg-indigo-500/5 dark:bg-indigo-650/5 blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* TWO-COLUMN FAQS LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          
          {/* LEFT SIDE: HEADING, INTRO, SEARCH BOX */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-indigo-200/50 dark:border-indigo-900/40 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 font-mono text-[10px] font-bold uppercase tracking-widest">
                <HelpCircle className="w-3 h-3 text-indigo-500" />
                <span>{language === "en" ? "Interactive Support" : "الدعم التفاعلي"}</span>
              </div>
              
              <h2 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight text-slate-900 dark:text-white">
                {language === "en" ? "Got Questions? We Have Real Answers." : "هل لديك أسئلة؟ لدينا إجابات حقيقية."}
              </h2>
              
              <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 font-normal leading-relaxed">
                {language === "en" 
                  ? "Explore honest, clear insights into how StudyGen AI Pro facilitates active learning and cognitive mastery. Use the search filter below to find specific technical answers instantly."
                  : "اكتشف إجابات واضحة وصادقة حول كيفية تسهيل ستادي جين برو للتعلم النشط والتمكن الإدراكي. استخدم مرشح البحث أدناه للعثور على إجابات تقنية محددة فوراً."}
              </p>
            </div>

            {/* LIVE SEARCH INPUT (FILTER) */}
            <div className="relative w-full group">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={language === "en" ? "Search questions or categories..." : "ابحث عن الأسئلة أو الأقسام..."}
                className="w-full pl-11 pr-4 py-3 bg-white/60 dark:bg-slate-950/40 backdrop-blur-md rounded-xl border border-slate-200 dark:border-slate-800 text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-normal text-slate-900 dark:text-white"
                aria-label={language === "en" ? "Search questions" : "البحث في الأسئلة الشائعة"}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute inset-y-0 right-3 flex items-center px-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-bold"
                  aria-label={language === "en" ? "Clear search" : "مسح البحث"}
                >
                  {language === "en" ? "Clear" : "مسح"}
                </button>
              )}
            </div>

            {/* Search Match Status Count */}
            {searchQuery && (
              <div className="text-xs font-mono font-medium text-slate-450 dark:text-slate-500">
                {language === "en" 
                  ? `Found ${filteredFaqs.length} matching questions` 
                  : `تم العثور على ${filteredFaqs.length} من الأسئلة المتطابقة`}
              </div>
            )}
          </div>

          {/* RIGHT SIDE: INTERACTIVE ACCORDION */}
          <div className="lg:col-span-7 space-y-4">
            <div className="space-y-4" role="presentation">
              <AnimatePresence initial={false}>
                {filteredFaqs.length > 0 ? (
                  filteredFaqs.map((item) => {
                    const isOpen = openId === item.id;
                    const question = language === "en" ? item.questionEn : item.questionAr;
                    const answer = language === "en" ? item.answerEn : item.answerAr;
                    const category = language === "en" ? item.categoryEn : item.categoryAr;

                    return (
                      <motion.div
                        key={item.id}
                        layout={!prefersReducedMotion ? "position" : undefined}
                        className={`rounded-2xl border border-slate-200/60 dark:border-slate-800/40 bg-white/50 dark:bg-slate-950/40 backdrop-blur-md transition-all duration-300 overflow-hidden shadow-sm hover:shadow-md ${isOpen ? "ring-1 ring-indigo-500/20 bg-white/80 dark:bg-slate-950/65" : ""}`}
                      >
                        {/* Header Trigger Button */}
                        <button
                          type="button"
                          onClick={() => toggleAccordion(item.id)}
                          aria-expanded={isOpen}
                          aria-controls={`panel-${item.id}`}
                          id={`button-${item.id}`}
                          className="w-full flex items-center justify-between gap-4 p-5 sm:p-6 text-start focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 rounded-2xl group"
                        >
                          <div className="flex items-center gap-3.5 flex-1 min-w-0">
                            <span className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 text-slate-450 dark:text-slate-400 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/30 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors flex-shrink-0">
                              {item.icon}
                            </span>
                            <div className="space-y-1">
                              <span className="text-[9px] font-mono font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase block">
                                {category}
                              </span>
                              <h3 className="text-sm sm:text-base font-bold font-display text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                {question}
                              </h3>
                            </div>
                          </div>
                          
                          {/* Animated Chevron Down Icon */}
                          <div className={`p-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-800/80 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200 transition-all duration-300 ${isOpen ? "rotate-180 bg-indigo-500/10 border-indigo-500/20 text-indigo-500" : ""}`}>
                            <ChevronDown className="w-4 h-4" />
                          </div>
                        </button>

                        {/* Expandable Accordion Panel */}
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              id={`panel-${item.id}`}
                              role="region"
                              aria-labelledby={`button-${item.id}`}
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25, ease: "easeInOut" }}
                            >
                              <div className="px-5 sm:px-6 pb-6 pt-1 border-t border-slate-100 dark:border-slate-900/60">
                                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                                  {answer}
                                </p>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center py-12 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-6 flex flex-col items-center justify-center gap-3"
                  >
                    <div className="p-3 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-400">
                      <Search className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                        {language === "en" ? "No matches found" : "لم يتم العثور على نتائج متطابقة"}
                      </p>
                      <p className="text-xs text-slate-450 dark:text-slate-500 font-normal">
                        {language === "en" 
                          ? "Try searching for simpler words like 'quiz', 'file', or 'Arabic'." 
                          : "جرب البحث عن كلمات أبسط مثل 'اختبار'، 'ملف'، أو 'العربية'."}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

        </div>

        {/* BOTTOM PREMIUM CTA ENCOURAGING USERS TO START STUDYING */}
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
              <span>{language === "en" ? "Maximize Your Cognitive Retention" : "زد معدل استيعابك الدراسي لأقصى حد"}</span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight text-slate-900 dark:text-white">
              {language === "en" 
                ? "Experience the Future of Dynamic Education" 
                : "جرب مستقبل التعليم التفاعلي والذكي الآن"}
            </h3>

            <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 font-normal leading-relaxed">
              {language === "en" 
                ? "Elevate your study routine with specialized cognitive frameworks designed to build confidence, maximize memory retention, and clarify complex courses."
                : "ارتقِ بروتينك الدراسي اليومي باستخدام أطر إدراكية متقدمة مصممة لبناء الثقة، وزيادة ترسيخ المعلومات في الذاكرة، وتبسيط المواد الأكثر صعوبة."}
            </p>

            <div className="pt-2">
              <Button
                variant="primary"
                size="lg"
                onClick={handleStartStudying}
                className="w-full sm:w-auto text-sm sm:text-base font-bold bg-indigo-650 hover:bg-indigo-600 text-white shadow-lg shadow-indigo-600/15 justify-center py-3 px-8 group"
                aria-label={language === "en" ? "Launch Your Study Workspace" : "شغّل مساحة المذاكرة الخاصة بك"}
                rightIcon={
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                }
              >
                {language === "en" ? "Launch Your Workspace" : "شغّل مساحة المذاكرة الخاصة بك"}
              </Button>
            </div>
          </div>
        </motion.div>

      </div>

    </section>
  );
}
