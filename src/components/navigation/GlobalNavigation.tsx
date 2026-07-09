import React, { useState, useEffect, useRef } from "react";
import { useTheme } from "../../providers/ThemeProvider";
import { useLanguage } from "../../providers/LanguageProvider";
import { useToast } from "../../providers/ToastProvider";
import { 
  Sparkles, 
  Globe, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  Check, 
  ArrowRight,
  ShieldAlert
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "../foundation/UiComponents";
import { useAuth } from "../../providers/AuthProvider";
import { useRouter } from "../../providers/RouterProvider";

interface GlobalNavigationProps {
  onSignInClick?: () => void;
  onGetStartedClick?: () => void;
  currentActiveTab?: string;
  onTabChange?: (tabId: string) => void;
}

export function GlobalNavigation({
  onSignInClick,
  onGetStartedClick,
  currentActiveTab = "home",
  onTabChange
}: GlobalNavigationProps) {
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage, dir } = useLanguage();
  const { showToast } = useToast();
  const { state: authState, signOut } = useAuth();
  const { navigateTo } = useRouter();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(currentActiveTab);

  const drawerRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  // Monitor Scroll for header sizing, blur and shadow adjustments
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Update activeTab when currentActiveTab prop changes
  useEffect(() => {
    setActiveTab(currentActiveTab);
  }, [currentActiveTab]);

  // Handle ESC key to close mobile menu/drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileMenuOpen) {
        setMobileMenuOpen(false);
        hamburgerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  // Handle Focus Trap when mobile menu is open
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const focusableElements = drawerRef.current?.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    if (!focusableElements || focusableElements.length === 0) return;

    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleFocusTrap = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement.focus();
          e.preventDefault();
        }
      }
    };

    window.addEventListener("keydown", handleFocusTrap);
    // Auto-focus first element in drawer
    firstElement.focus();

    return () => window.removeEventListener("keydown", handleFocusTrap);
  }, [mobileMenuOpen]);

  const navLinks = [
    { id: "home", labelEn: "Home", labelAr: "الرئيسية" },
    { id: "features", labelEn: "Features", labelAr: "المميزات" },
    { id: "how-it-works", labelEn: "How It Works", labelAr: "كيف يعمل" },
    { id: "faq", labelEn: "FAQ", labelAr: "الأسئلة الشائعة" },
    { id: "contact", labelEn: "Contact", labelAr: "اتصل بنا" },
  ];

  const handleLinkClick = (id: string, label: string) => {
    setActiveTab(id);
    if (onTabChange) {
      onTabChange(id);
    }
    setMobileMenuOpen(false);
    
    showToast(
      language === "en" 
        ? `Navigated to ${label} section.` 
        : `تم الانتقال إلى قسم ${label}.`,
      "success"
    );
  };

  const handleAuthAction = (action: "signin" | "getstarted") => {
    setMobileMenuOpen(false);
    if (action === "signin") {
      if (onSignInClick) onSignInClick();
      else navigateTo("dashboard");
    } else {
      if (onGetStartedClick) onGetStartedClick();
      else navigateTo("dashboard");
    }
  };

  // Drawer transition variables based on language direction
  const slideVariants = {
    closed: {
      x: dir === "rtl" ? "-100%" : "100%",
      transition: { type: "spring", stiffness: 380, damping: 30 }
    },
    open: {
      x: 0,
      transition: { type: "spring", stiffness: 380, damping: 30 }
    }
  };

  return (
    <>
      {/* Sticky Premium Header */}
      <header
        id="global-header"
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b 
          ${scrolled 
            ? "py-3 bg-white/80 dark:bg-slate-950/85 backdrop-blur-xl shadow-md border-slate-200/60 dark:border-slate-900/80" 
            : "py-5 bg-white/40 dark:bg-slate-950/40 backdrop-blur-md border-transparent"
          }`}
        role="banner"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            
            {/* LEFT AREA: StudyGen AI Pro Logo & Subtitle */}
            <div className="flex items-center">
              <button
                onClick={() => handleLinkClick("home", language === "en" ? "Home" : "الرئيسية")}
                className="flex items-center gap-3 text-start group focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-xl p-1 transition-all"
                aria-label={language === "en" ? "StudyGen AI Pro Home" : "الرئيسية لستادي جين برو"}
              >
                <motion.div 
                  className="p-2 rounded-xl bg-gradient-to-tr from-indigo-650 to-purple-600 text-white shadow-lg shadow-indigo-600/20"
                  whileHover={{ scale: 1.08, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 400, damping: 10 }}
                >
                  <Sparkles className="w-5 h-5" />
                </motion.div>
                <div className="flex flex-col">
                  <span className="font-display font-extrabold text-base sm:text-lg tracking-tight bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-900 dark:from-white dark:via-indigo-100 dark:to-indigo-200 bg-clip-text text-transparent group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {language === "en" ? "StudyGen AI Pro" : "ستادي جين برو"}
                  </span>
                  <span className="text-[10px] text-slate-450 dark:text-slate-500 font-bold uppercase tracking-widest leading-none">
                    {language === "en" ? "Next-Gen AI Companion" : "رفيق الذكاء الاصطناعي"}
                  </span>
                </div>
              </button>
            </div>

            {/* CENTER AREA: Premium Navigation Links */}
            <nav 
              className="hidden md:flex items-center gap-1 sm:gap-2"
              role="navigation"
              aria-label={language === "en" ? "Primary Navigation" : "الملاحة الرئيسية"}
            >
              {navLinks.map((link) => {
                const label = language === "en" ? link.labelEn : link.labelAr;
                const isActive = activeTab === link.id;

                return (
                  <button
                    key={link.id}
                    onClick={() => handleLinkClick(link.id, label)}
                    className={`relative px-4 py-2 text-xs sm:text-sm font-semibold transition-all rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 
                      ${isActive 
                        ? "text-indigo-650 dark:text-indigo-400 font-bold" 
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-150 hover:bg-slate-100/40 dark:hover:bg-slate-900/30"
                      }`}
                  >
                    <span className="relative z-10">{label}</span>
                    {isActive && (
                      <motion.div
                        layoutId="nav-underline"
                        className="absolute bottom-0 left-3 right-3 h-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* RIGHT AREA: Core Actions */}
            <div className="hidden lg:flex items-center gap-3">
              {/* Language Switcher */}
              <button
                onClick={toggleLanguage}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all font-semibold text-xs flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                title={language === "en" ? "Switch to Arabic" : "التغيير إلى الإنجليزية"}
                aria-label={language === "en" ? "Switch to Arabic" : "التغيير إلى الإنجليزية"}
              >
                <Globe className="w-4 h-4 text-indigo-500" />
                <span>{language === "en" ? "العربية" : "English"}</span>
              </button>

              {/* Light / Dark Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
                aria-label={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {theme === "dark" ? <Sun className="w-4.5 h-4.5 text-amber-500" /> : <Moon className="w-4.5 h-4.5 text-indigo-600" />}
              </button>

              {/* Divider */}
              <div className="h-5 w-[1px] bg-slate-200 dark:bg-slate-800 mx-1" aria-hidden="true" />

              <Button
                variant="primary"
                size="sm"
                onClick={() => navigateTo("dashboard")}
                className="text-xs font-bold bg-indigo-650 hover:bg-indigo-600 dark:bg-indigo-650 dark:hover:bg-indigo-600 text-white shadow-sm"
                rightIcon={<ArrowRight className="w-3.5 h-3.5 transform flip-x-rtl" />}
              >
                {language === "en" ? "Start Studying" : "ابدأ الدراسة الآن"}
              </Button>
            </div>

            {/* Tablet & Mobile Right Panel Controls */}
            <div className="flex lg:hidden items-center gap-2">
              {/* Language Selector (Tablet Only) */}
              <button
                onClick={toggleLanguage}
                className="hidden sm:flex p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all font-semibold text-xs items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                aria-label={language === "en" ? "Switch to Arabic" : "التغيير إلى الإنجليزية"}
              >
                <Globe className="w-4 h-4 text-indigo-500" />
                <span>{language === "en" ? "العربية" : "English"}</span>
              </button>

              {/* Theme Toggle (Tablet Only) */}
              <button
                onClick={toggleTheme}
                className="hidden sm:flex p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                aria-label={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {theme === "dark" ? <Sun className="w-4.5 h-4.5 text-amber-500" /> : <Moon className="w-4.5 h-4.5 text-indigo-600" />}
              </button>

              {/* Animated Hamburger Trigger */}
              <button
                ref={hamburgerRef}
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-drawer"
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              >
                {mobileMenuOpen ? <X className="w-5 h-5 text-indigo-500" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Spacer to prevent header content overlay when header is sticky */}
      <div className="h-[73px]" aria-hidden="true" />

      {/* MOBILE DRAWER OVERLAY & PANEL */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            
            {/* Backdrop Overlay Blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
              aria-hidden="true"
            />

            {/* Slide-out Drawer Menu */}
            <motion.div
              id="mobile-drawer"
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label={language === "en" ? "Navigation menu" : "قائمة التنقل"}
              variants={slideVariants}
              initial="closed"
              animate="open"
              exit="closed"
              className={`fixed top-0 bottom-0 w-full max-w-sm bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-900 shadow-2xl p-6 flex flex-col justify-between overflow-y-auto z-50
                ${dir === "rtl" ? "left-0 border-r" : "right-0 border-l"}`}
            >
              <div>
                
                {/* Header inside drawer */}
                <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-900">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-indigo-600 text-white">
                      <Sparkles className="w-4.5 h-4.5" />
                    </div>
                    <span className="font-display font-bold text-sm text-slate-900 dark:text-white">
                      {language === "en" ? "StudyGen AI Pro" : "ستادي جين برو"}
                    </span>
                  </div>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    aria-label="Close menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Navigation Links inside Drawer */}
                <nav className="flex flex-col gap-1.5 pt-6" aria-label="Mobile Navigation">
                  {navLinks.map((link) => {
                    const label = language === "en" ? link.labelEn : link.labelAr;
                    const isActive = activeTab === link.id;

                    return (
                      <button
                        key={link.id}
                        onClick={() => handleLinkClick(link.id, label)}
                        className={`flex items-center justify-between px-4 py-3.5 text-sm font-semibold rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/40 text-start
                          ${isActive 
                            ? "bg-indigo-500/10 text-indigo-650 dark:text-indigo-400 font-bold" 
                            : "text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/60"
                          }`}
                      >
                        <span>{label}</span>
                        {isActive && <div className="w-1.5 h-1.5 rounded-full bg-indigo-650 dark:bg-indigo-450" />}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Drawer Bottom Actions Area */}
              <div className="pt-6 border-t border-slate-100 dark:border-slate-900 space-y-4">
                
                {/* Mobile Extra Controls (Shown in Drawer) */}
                <div className="flex items-center justify-between gap-4 sm:hidden pb-2">
                  <div className="flex items-center gap-1">
                    <Globe className="w-4 h-4 text-indigo-500" />
                    <span className="text-xs font-semibold text-slate-500">
                      {language === "en" ? "Language" : "اللغة"}
                    </span>
                  </div>
                  <button
                    onClick={toggleLanguage}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900"
                  >
                    {language === "en" ? "العربية" : "English"}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4 sm:hidden pb-4 border-b border-slate-100 dark:border-slate-900/65">
                  <div className="flex items-center gap-1">
                    {theme === "dark" ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                    <span className="text-xs font-semibold text-slate-500">
                      {language === "en" ? "Dark Mode" : "الوضع الداكن"}
                    </span>
                  </div>
                  <button
                    onClick={toggleTheme}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900"
                  >
                    {theme === "dark" ? (language === "en" ? "Disable" : "تعطيل") : (language === "en" ? "Enable" : "تمكين")}
                  </button>
                </div>

                {/* Authentication Buttons */}
                <div className="flex flex-col gap-2.5">
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigateTo("dashboard");
                    }}
                    className="w-full text-xs font-bold bg-indigo-650 hover:bg-indigo-600 text-white shadow-sm justify-center"
                    rightIcon={<ArrowRight className="w-3.5 h-3.5 transform flip-x-rtl" />}
                  >
                    {language === "en" ? "Start Studying" : "ابدأ الدراسة الآن"}
                  </Button>
                </div>

                {/* Copyright / App Version Info */}
                <p className="text-[10px] text-center text-slate-400 dark:text-slate-500 font-mono">
                  StudyGen AI Pro v1.0.0
                </p>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
