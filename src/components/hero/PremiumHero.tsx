import React, { useState, useEffect, useRef } from "react";
import { useLanguage } from "../../providers/LanguageProvider";
import { useTheme } from "../../providers/ThemeProvider";
import { useToast } from "../../providers/ToastProvider";
import { 
  Sparkles, 
  ArrowRight, 
  Brain, 
  Cpu, 
  BookOpen, 
  Zap, 
  Activity,
  MousePointer,
  ChevronDown,
  Lock,
  Globe
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "../foundation/UiComponents";

interface PremiumHeroProps {
  onGetStarted?: () => void;
  onExploreFeatures?: () => void;
}

export function PremiumHero({ onGetStarted, onExploreFeatures }: PremiumHeroProps) {
  const { language, dir } = useLanguage();
  const { theme } = useTheme();
  const { showToast } = useToast();
  const prefersReducedMotion = useReducedMotion();

  // State for interactive neural graph hover states
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  
  // Parallax coordinates for interactive mouse effect
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle interactive mouse parallax
  const handleMouseMove = (e: React.MouseEvent) => {
    if (prefersReducedMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) / 25;
    const y = (e.clientY - rect.top - rect.height / 2) / 25;
    setMousePosition({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePosition({ x: 0, y: 0 });
    setHoveredNode(null);
  };

  // Node details for our abstract CSS/SVG learning neural network
  const nodes = [
    {
      id: "active-recall",
      icon: <Brain className="w-5 h-5" />,
      labelEn: "Active Recall",
      labelAr: "الاسترجاع النشط",
      x: "15%",
      y: "25%",
      color: "from-indigo-500 to-cyan-400",
      detailsEn: "89% retention weight",
      detailsAr: "وزن استبقاء 89%"
    },
    {
      id: "cognitive-mesh",
      icon: <Cpu className="w-5 h-5" />,
      labelEn: "Cognitive Mesh",
      labelAr: "الشبكة الإدراكية",
      x: "80%",
      y: "20%",
      color: "from-purple-500 to-pink-500",
      detailsEn: "Smart cross-linking",
      detailsAr: "ربط ذكي متقاطع"
    },
    {
      id: "spaced-repetition",
      icon: <Zap className="w-5 h-5" />,
      labelEn: "Spaced Repetition",
      labelAr: "التكرار المتباعد",
      x: "82%",
      y: "72%",
      color: "from-amber-500 to-orange-500",
      detailsEn: "Ebbinghaus curve sync",
      detailsAr: "مزامنة منحنى إيبنغهاوس"
    },
    {
      id: "semantic-parsing",
      icon: <BookOpen className="w-5 h-5" />,
      labelEn: "Semantic Parsing",
      labelAr: "التحليل الدلالي",
      x: "12%",
      y: "75%",
      color: "from-emerald-500 to-teal-400",
      detailsEn: "Dynamic text decoding",
      detailsAr: "فك ترميز النصوص تفاعلياً"
    },
  ];

  const handleNodeClick = (nodeId: string, nodeLabel: string) => {
    showToast(
      language === "en" 
        ? `Cognitive Engine: ${nodeLabel} module engaged.` 
        : `المحرك المعرفي: تم تشغيل وحدة ${nodeLabel}.`, 
      "info"
    );
  };

  // Safe navigation fallback triggers
  const handlePrimaryCTA = () => {
    if (onGetStarted) {
      onGetStarted();
    } else {
      showToast(
        language === "en" 
          ? "Onboarding system loaded. Transitioning to study workspace..." 
          : "تم تحميل نظام التهيئة. جاري الانتقال إلى مساحة الدراسة...", 
        "success"
      );
    }
  };

  const handleSecondaryCTA = () => {
    if (onExploreFeatures) {
      onExploreFeatures();
    } else {
      // Find the features section if it exists on page, scroll to it, otherwise fire toast
      const el = document.getElementById("features");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      } else {
        showToast(
          language === "en" 
            ? "Scrolling to intelligent features section..." 
            : "جاري الانتقال إلى قسم الميزات الذكية...", 
          "info"
        );
      }
    }
  };

  // Localized texts
  const badgeText = language === "en" ? "✨ AI-Powered Learning Platform" : "✨ منصة تعليمية مدعومة بالذكاء الاصطناعي";
  
  const headlinePart1 = language === "en" ? "Master Any Subject." : "أتقن أي مادة دراسية.";
  const headlinePart2 = language === "en" ? "Powered by Pure Intelligence." : "بدعم من الذكاء الخالص.";
  
  const descriptionText = language === "en" 
    ? "StudyGen AI Pro is your cognitive-science-driven study companion. Create in-depth summaries, interactive active-recall quizzes, smart flashcards, and personalized learning plans in seconds."
    : "ستادي جين برو هو رفيقك الدراسي الشخصي القائم على العلوم الإدراكية. أنشئ ملخصات متعمقة، واختبارات تفاعلية للاسترجاع النشط، وبطاقات تعليمية ذكية، وخططاً دراسية مخصصة في ثوانٍ معدودة.";

  const primaryBtnText = language === "en" ? "Get Started" : "ابدأ الآن";
  const secondaryBtnText = language === "en" ? "Explore Features" : "استكشف المميزات";

  return (
    <section 
      id="home"
      className="relative min-h-[calc(100vh-73px)] flex items-center justify-center overflow-hidden py-12 md:py-20 lg:py-24"
      aria-label="Premium AI Hero Section"
    >
      
      {/* 1. BACKGROUND LAYER: Animated Gradient Mesh, Glows & Soft Noise Texture */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
        {/* Soft Animated Gradient Mesh */}
        <div className="absolute inset-0 bg-slate-50 dark:bg-slate-950 transition-colors duration-500" />
        
        {/* Ambient Radial Glowing Lights */}
        <div className="absolute top-[10%] left-[15%] w-[350px] sm:w-[500px] h-[350px] sm:h-[500px] rounded-full bg-gradient-to-tr from-indigo-500/10 via-purple-500/5 to-transparent blur-3xl dark:from-indigo-650/15 dark:via-purple-650/10 dark:to-transparent" />
        <div className="absolute bottom-[10%] right-[10%] w-[350px] sm:w-[500px] h-[350px] sm:h-[500px] rounded-full bg-gradient-to-br from-cyan-500/10 via-indigo-500/5 to-transparent blur-3xl dark:from-cyan-500/10 dark:via-indigo-650/10 dark:to-transparent" />
        
        {/* Dynamic Ray Lights */}
        <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[80vw] h-[40vh] bg-gradient-to-b from-indigo-500/5 via-transparent to-transparent blur-2xl" />

        {/* Minimal Noise Texture via SVG Overlay */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.015] dark:opacity-[0.025]" xmlns="http://www.w3.org/2000/svg">
          <filter id="noise">
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="matrix" values="0 0 0 0 0   0 0 0 0 0   0 0 0 0 0  0 0 0 0.07 0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#noise)" />
        </svg>
      </div>

      {/* 2. MAIN LAYOUT CONTAINER */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* LEFT CONTENT AREA */}
          <div className="lg:col-span-7 flex flex-col items-start text-start space-y-6 md:space-y-8">
            
            {/* Premium Badge */}
            <motion.div
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, type: "spring" }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-indigo-200/55 dark:border-indigo-900/55 bg-indigo-500/5 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-display font-bold text-xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>{badgeText}</span>
            </motion.div>

            {/* Headline */}
            <div className="space-y-3 md:space-y-4">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-4xl sm:text-5xl md:text-6xl font-display font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]"
              >
                <span className="block">{headlinePart1}</span>
                <span className="block mt-1 bg-gradient-to-r from-indigo-650 via-purple-650 to-indigo-500 dark:from-indigo-400 dark:via-purple-400 dark:to-indigo-300 bg-clip-text text-transparent pb-1">
                  {headlinePart2}
                </span>
              </motion.h1>
            </div>

            {/* Short Description */}
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-base md:text-lg text-slate-600 dark:text-slate-350 max-w-2xl leading-relaxed font-normal"
            >
              {descriptionText}
            </motion.p>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-wrap items-center gap-4 w-full sm:w-auto"
            >
              <Button
                variant="primary"
                size="lg"
                onClick={handlePrimaryCTA}
                className="w-full sm:w-auto text-sm sm:text-base font-bold bg-indigo-650 hover:bg-indigo-600 text-white shadow-lg shadow-indigo-600/15 justify-center py-3 px-7 group"
                aria-label={primaryBtnText}
                rightIcon={
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                }
              >
                {primaryBtnText}
              </Button>

              <Button
                variant="outline"
                size="lg"
                onClick={handleSecondaryCTA}
                className="w-full sm:w-auto text-sm sm:text-base font-bold border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm justify-center py-3 px-7 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all"
                aria-label={secondaryBtnText}
              >
                {secondaryBtnText}
              </Button>
            </motion.div>

          </div>

          {/* RIGHT CONTENT AREA: ABSTRACT LIVING NEURAL NETWORK VISUALIZATION */}
          <div className="lg:col-span-5 flex items-center justify-center relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2, type: "spring" }}
              className="relative w-full max-w-[460px] aspect-square rounded-3xl border border-slate-200/50 dark:border-slate-800/40 bg-white/40 dark:bg-slate-950/40 backdrop-blur-xl shadow-2xl p-6 overflow-hidden flex items-center justify-center group"
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              ref={containerRef}
              style={
                !prefersReducedMotion
                  ? {
                      x: mousePosition.x,
                      y: mousePosition.y,
                      transition: "transform 0.15s ease-out",
                    }
                  : undefined
              }
            >
              
              {/* Subtle Tech Grid lines in visualization background */}
              <div className="absolute inset-0 -z-10 opacity-[0.03] dark:opacity-[0.06] bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px]" />

              {/* Central Glowing Core Orb */}
              <div className="absolute w-44 h-44 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 blur-2xl animate-pulse pointer-events-none" />
              <motion.div 
                className="relative z-10 w-24 h-24 rounded-full bg-gradient-to-tr from-indigo-650 via-purple-600 to-indigo-500 text-white flex items-center justify-center shadow-xl shadow-indigo-600/30 border border-white/20"
                animate={!prefersReducedMotion ? {
                  scale: [1, 1.05, 1],
                  rotate: [0, 180, 360],
                } : {}}
                transition={{
                  duration: 25,
                  repeat: Infinity,
                  ease: "linear",
                }}
              >
                {/* Micro sparks glowing orb */}
                <div className="absolute inset-0 rounded-full bg-indigo-450 opacity-20 blur-md scale-110" />
                <Sparkles className="w-10 h-10 text-white animate-pulse" />
              </motion.div>

              {/* Dynamic Connecting Laser SVG Lines */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
                {/* Active Recall Line */}
                <motion.line
                  x1="15%" y1="25%" x2="50%" y2="50%"
                  stroke={hoveredNode === "active-recall" ? "url(#laserGradHover)" : "url(#laserGrad)"}
                  strokeWidth={hoveredNode === "active-recall" ? "2.5" : "1.5"}
                  className="transition-all duration-300"
                />
                
                {/* Cognitive Mesh Line */}
                <motion.line
                  x1="80%" y1="20%" x2="50%" y2="50%"
                  stroke={hoveredNode === "cognitive-mesh" ? "url(#laserGradHover)" : "url(#laserGrad)"}
                  strokeWidth={hoveredNode === "cognitive-mesh" ? "2.5" : "1.5"}
                  className="transition-all duration-300"
                />

                {/* Spaced Repetition Line */}
                <motion.line
                  x1="82%" y1="72%" x2="50%" y2="50%"
                  stroke={hoveredNode === "spaced-repetition" ? "url(#laserGradHover)" : "url(#laserGrad)"}
                  strokeWidth={hoveredNode === "spaced-repetition" ? "2.5" : "1.5"}
                  className="transition-all duration-300"
                />

                {/* Semantic Parsing Line */}
                <motion.line
                  x1="12%" y1="75%" x2="50%" y2="50%"
                  stroke={hoveredNode === "semantic-parsing" ? "url(#laserGradHover)" : "url(#laserGrad)"}
                  strokeWidth={hoveredNode === "semantic-parsing" ? "2.5" : "1.5"}
                  className="transition-all duration-300"
                />

                {/* Gradients definitions */}
                <defs>
                  <linearGradient id="laserGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity="0.4" />
                    <stop offset="50%" stopColor="#a855f7" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity="0.4" />
                  </linearGradient>
                  <linearGradient id="laserGradHover" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.9" />
                    <stop offset="50%" stopColor="#c084fc" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.9" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Pulsing Signal Dots travelling down connections */}
              {!prefersReducedMotion && (
                <div className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
                  {/* Signal 1 */}
                  <div className="absolute w-2 h-2 rounded-full bg-cyan-400 blur-[1px] animate-ping" style={{ left: "32.5%", top: "37.5%" }} />
                  {/* Signal 2 */}
                  <div className="absolute w-2 h-2 rounded-full bg-purple-400 blur-[1px] animate-ping" style={{ left: "65%", top: "35%" }} />
                  {/* Signal 3 */}
                  <div className="absolute w-2 h-2 rounded-full bg-orange-400 blur-[1px] animate-ping" style={{ left: "66%", top: "61%" }} />
                  {/* Signal 4 */}
                  <div className="absolute w-2 h-2 rounded-full bg-emerald-400 blur-[1px] animate-ping" style={{ left: "31%", top: "62.5%" }} />
                </div>
              )}

              {/* Orbiting Interactive Intelligent Nodes */}
              {nodes.map((node) => {
                const isHovered = hoveredNode === node.id;
                const nodeLabel = language === "en" ? node.labelEn : node.labelAr;
                const nodeDetails = language === "en" ? node.detailsEn : node.detailsAr;

                return (
                  <button
                    key={node.id}
                    className="absolute group/node focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-full z-25 p-1"
                    style={{ left: node.x, top: node.y }}
                    onMouseEnter={() => setHoveredNode(node.id)}
                    onMouseLeave={() => setHoveredNode(null)}
                    onClick={() => handleNodeClick(node.id, nodeLabel)}
                    aria-label={nodeLabel}
                  >
                    {/* Node Core Bubble */}
                    <div className="relative">
                      {/* Aura glowing effect */}
                      <div className={`absolute inset-[-6px] rounded-full bg-gradient-to-tr ${node.color} opacity-0 group-hover/node:opacity-30 blur-md transition-all duration-300 scale-110 
                        ${isHovered ? "opacity-30 scale-125" : ""}`} 
                      />
                      
                      {/* Inner Bubble */}
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center border transition-all duration-300 
                        ${isHovered
                          ? `bg-gradient-to-tr ${node.color} border-transparent text-white scale-110 shadow-lg` 
                          : "bg-white/90 dark:bg-slate-900/90 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-350 dark:hover:border-slate-700 hover:scale-105"
                        }`}
                      >
                        {node.icon}
                      </div>

                      {/* Interactive floating descriptive info tag overlay */}
                      <div className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-3.5 whitespace-nowrap bg-slate-900/95 dark:bg-slate-950/95 border border-slate-800 text-white px-3 py-1.5 rounded-xl flex flex-col items-center gap-0.5 text-[10px] shadow-xl pointer-events-none transition-all duration-300 origin-bottom
                        ${isHovered ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-1"}`}
                      >
                        <span className="font-bold text-xs">{nodeLabel}</span>
                        <span className="font-mono text-slate-400 font-medium">{nodeDetails}</span>
                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-[5px] border-transparent border-t-slate-900/95" />
                      </div>
                    </div>
                  </button>
                );
              })}

              {/* Minimal Interactive Prompt Signifier */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100/60 dark:bg-slate-900/60 border border-slate-200/40 dark:border-slate-800/40 text-[10px] font-mono text-slate-500 dark:text-slate-400 select-none">
                <MousePointer className="w-3 h-3 text-indigo-500" />
                <span>{language === "en" ? "HOVER NODES TO DISCOVER" : "مرر مؤشر الفأرة للاكتشاف"}</span>
              </div>

            </motion.div>
          </div>

        </div>
      </div>

      {/* 3. SCROLL DOWN INDICATOR */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 pointer-events-none" aria-hidden="true">
        <motion.div
          animate={!prefersReducedMotion ? {
            y: [0, 8, 0],
          } : {}}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="flex flex-col items-center gap-1.5 opacity-60 dark:opacity-40"
        >
          <span className="font-mono text-[9px] uppercase tracking-widest text-slate-500">
            {language === "en" ? "Scroll to Explore" : "انزل للاسفل للاستكشاف"}
          </span>
          <ChevronDown className="w-4 h-4 text-slate-500" />
        </motion.div>
      </div>

    </section>
  );
}
