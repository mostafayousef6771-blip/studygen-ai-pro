import React, { useState } from "react";
import { useTheme } from "../../providers/ThemeProvider";
import { useLanguage } from "../../providers/LanguageProvider";
import { useToast } from "../../providers/ToastProvider";
import { useRouter } from "../../providers/RouterProvider";
import { 
  Sparkles, 
  Globe, 
  Sun, 
  Moon, 
  ChevronUp, 
  ArrowRight, 
  Mail, 
  ShieldCheck, 
  FileText, 
  HelpCircle,
  Clock,
  Heart
} from "lucide-react";
import { motion } from "motion/react";
import { Button } from "../foundation/UiComponents";
import { Container } from "../foundation/LayoutElements";

export function PremiumFooter() {
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage, dir } = useLanguage();
  const { showToast } = useToast();
  const { currentPath, navigateTo } = useRouter();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      showToast(
        language === "en" 
          ? "Please enter a valid email address." 
          : "يرجى إدخال بريد إلكتروني صالح.", 
        "error"
      );
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setEmail("");
      showToast(
        language === "en" 
          ? "Subscription successful! Stay tuned for product updates." 
          : "تم الاشتراك بنجاح! ترقبوا آخر تحديثات المنتج.", 
        "success"
      );
    }, 850);
  };

  const handleLinkClick = (tabId: string) => {
    if (tabId === "home") {
      navigateTo("home");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (tabId === "features" || tabId === "how-it-works" || tabId === "faq") {
      if (currentPath !== "home") {
        navigateTo("home");
        setTimeout(() => {
          document.getElementById(tabId)?.scrollIntoView({ behavior: "smooth" });
        }, 120);
      } else {
        document.getElementById(tabId)?.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    showToast(
      language === "en" ? "Scrolling back to top" : "الرجوع إلى أعلى الصفحة", 
      "info"
    );
  };

  const handleDummyClick = (titleEn: string, titleAr: string) => {
    showToast(
      language === "en"
        ? `${titleEn} documentation sandbox is active.`
        : `ملف ${titleAr} نشط في بيئة العمل الآمنة.`,
      "info"
    );
  };

  return (
    <footer 
      className="relative border-t border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 py-16 lg:py-20 overflow-hidden transition-colors duration-300"
      aria-label="StudyGen AI Pro Footer"
    >
      
      {/* Background radial highlight */}
      <div className="absolute inset-0 -z-10 pointer-events-none" aria-hidden="true">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] rounded-full bg-indigo-500/5 dark:bg-indigo-650/5 blur-3xl" />
      </div>

      <Container className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 lg:space-y-16">
        
        {/* RESPONSIVE FOOTER GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 md:gap-12">
          
          {/* COLUMN 1: Logo, Short Brand Description, Mission Statement */}
          <div className="lg:col-span-4 space-y-5 text-start">
            
            {/* Logo */}
            <div className="flex items-center">
              <button
                onClick={() => handleLinkClick("home")}
                className="flex items-center gap-3 text-start group focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-xl p-1 transition-all"
                aria-label={language === "en" ? "StudyGen AI Pro Home" : "الرئيسية لستادي جين برو"}
              >
                <div className="p-2 rounded-xl bg-gradient-to-tr from-indigo-650 to-purple-600 text-white shadow-lg shadow-indigo-600/10">
                  <Sparkles className="w-5 h-5" />
                </div>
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

            {/* Brand Description */}
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
              {language === "en" 
                ? "Experience the vanguard of academic workflows. Seamlessly structure custom study materials with specialized AI agents tailored to maximize conceptual mastery and active recall."
                : "اختبر طليعة الأنظمة الأكاديمية المتطورة. نظّم موادك التعليمية بسلاسة تامة مع مساعدي الذكاء الاصطناعي المخصصين لزيادة معدلات الفهم والاسترجاع."}
            </p>

            {/* Mission Statement */}
            <div className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-950/40 text-slate-450 dark:text-slate-500 text-xs flex items-center gap-3">
              <ShieldCheck className="w-4 h-4 text-indigo-500 flex-shrink-0" />
              <p className="font-medium">
                {language === "en"
                  ? "Mission: Empowering active global education through high-fidelity, cognitive sandbox solutions."
                  : "رسالتنا: تمكين التعليم العالمي النشط والفعال من خلال حلول تقنية إدراكية فائقة الدقة والفعالية."}
              </p>
            </div>
          </div>

          {/* COLUMN 2: Platform Links */}
          <div className="lg:col-span-2 space-y-4 text-start">
            <h4 className="text-xs font-mono font-bold uppercase text-slate-900 dark:text-white tracking-widest">
              {language === "en" ? "Platform" : "المنصة"}
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm font-medium" role="list">
              {[
                { id: "home", labelEn: "Home", labelAr: "الرئيسية" },
                { id: "features", labelEn: "Features", labelAr: "المميزات" },
                { id: "how-it-works", labelEn: "How It Works", labelAr: "كيف يعمل" },
                { id: "faq", labelEn: "FAQ", labelAr: "الأسئلة الشائعة" }
              ].map((link) => (
                <li key={link.id}>
                  <button
                    onClick={() => handleLinkClick(link.id)}
                    className="text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded px-1 py-0.5 transition-colors"
                  >
                    {language === "en" ? link.labelEn : link.labelAr}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* COLUMN 3: Resources Links */}
          <div className="lg:col-span-2 space-y-4 text-start">
            <h4 className="text-xs font-mono font-bold uppercase text-slate-900 dark:text-white tracking-widest">
              {language === "en" ? "Resources" : "المصادر"}
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm font-medium" role="list">
              {[
                { key: "docs", labelEn: "Documentation", labelAr: "المستندات" },
                { key: "privacy", labelEn: "Privacy Policy", labelAr: "سياسة الخصوصية" },
                { key: "terms", labelEn: "Terms of Service", labelAr: "شروط الخدمة" },
                { key: "accessibility", labelEn: "Accessibility Statement", labelAr: "إمكانية الوصول" }
              ].map((item) => (
                <li key={item.key}>
                  <button
                    onClick={() => handleDummyClick(item.labelEn, item.labelAr)}
                    className="text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded px-1 py-0.5 transition-colors text-start"
                  >
                    {language === "en" ? item.labelEn : item.labelAr}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* COLUMN 4: Stay Updated Newsletter Input */}
          <div className="lg:col-span-4 space-y-4 text-start">
            <h4 className="text-xs font-mono font-bold uppercase text-slate-900 dark:text-white tracking-widest">
              {language === "en" ? "Stay Updated" : "ابقَ على اطلاع"}
            </h4>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
              {language === "en"
                ? "Subscribe to get real notifications on major features release, security upgrades, and dynamic academic outlines."
                : "اشترك لتلقي إشعارات حقيقية حول إصدار الميزات الكبرى وترقيات الأمان والمخططات الأكاديمية الجديدة."}
            </p>

            <form onSubmit={handleSubscribe} className="space-y-3">
              <div className="relative group">
                <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={language === "en" ? "Enter your email address..." : "أدخل بريدك الإلكتروني..."}
                  className="w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-slate-900 dark:text-white font-normal"
                  aria-label={language === "en" ? "Email Address for newsletter" : "البريد الإلكتروني للنشرة البريدية"}
                />
              </div>
              <Button
                variant="primary"
                size="sm"
                type="submit"
                isLoading={loading}
                className="w-full bg-indigo-650 hover:bg-indigo-600 text-white font-bold text-xs py-2.5 px-4 shadow-md justify-center group"
                rightIcon={
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                }
              >
                {language === "en" ? "Subscribe" : "اشترك الآن"}
              </Button>
            </form>
          </div>

        </div>

        {/* BOTTOM SECTION BAR */}
        <div className="pt-8 border-t border-slate-100 dark:border-slate-900 flex flex-col md:flex-row items-center justify-between gap-6">
          
          {/* Leftside: Copyright */}
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-start">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              &copy; {new Date().getFullYear()} StudyGen AI Pro. All rights reserved.
            </span>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-800">|</span>
            <span className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold font-mono flex items-center gap-1.5">
              <Heart className="w-3 h-3 text-red-500 fill-red-500" />
              <span>
                {language === "en" ? "Built with AI for Better Learning" : "بُني بالذكاء الاصطناعي لتعليم أفضل"}
              </span>
            </span>
          </div>

          {/* Rightside Controls & Back To Top */}
          <div className="flex items-center flex-wrap gap-4 justify-center md:justify-end">
            
            {/* Language switch button */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-500 dark:text-slate-300 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
              aria-label={language === "en" ? "Switch to Arabic" : "التغيير للغة الإنجليزية"}
            >
              <Globe className="w-3.5 h-3.5 text-indigo-500" />
              <span>{language === "en" ? "العربية" : "English"}</span>
            </button>

            {/* Theme switch button */}
            <button
              onClick={toggleTheme}
              className="flex items-center justify-center p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-500 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
              aria-label={theme === "light" ? "Switch to Dark Theme" : "Switch to Light Theme"}
            >
              {theme === "light" ? (
                <Moon className="w-3.5 h-3.5 text-slate-500" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-amber-500" />
              )}
            </button>

            {/* Back to top button */}
            <button
              onClick={handleScrollToTop}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-200/50 dark:border-indigo-900/40 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
              aria-label={language === "en" ? "Scroll to Top" : "العودة إلى أعلى الصفحة"}
            >
              <span>{language === "en" ? "Back To Top" : "العودة للأعلى"}</span>
              <ChevronUp className="w-3.5 h-3.5" />
            </button>

          </div>

        </div>

      </Container>
    </footer>
  );
}
