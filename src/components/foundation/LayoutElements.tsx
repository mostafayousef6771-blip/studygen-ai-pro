import React from "react";
import { motion } from "motion/react";
import { useLanguage } from "../../providers/LanguageProvider";

/**
 * 10. Reusable Container component
 * Desktop-first precision, fluid maximum-width, responsive horizontal padding
 */
export function Container({
  children,
  className = "",
  id,
  as: Component = "div",
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
  as?: React.ElementType;
}) {
  return (
    <Component
      id={id}
      className={`w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${className}`}
    >
      {children}
    </Component>
  );
}

/**
 * 11. Reusable Section component
 * Standardized vertical rhythm, optional screen-reader title, adaptive background and glass styles
 */
export function Section({
  children,
  className = "",
  id,
  title,
  srTitle,
  variant = "transparent",
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
  title?: string;
  srTitle?: string;
  variant?: "transparent" | "card" | "glass";
}) {
  const baseClass = "py-6 sm:py-8 md:py-12";
  const variants = {
    transparent: "",
    card: "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm",
    glass: "glass-panel p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/40 backdrop-blur-xl shadow-lg",
  };

  return (
    <section id={id} className={`${baseClass} ${variants[variant]} ${className}`}>
      {srTitle && <h2 className="sr-only">{srTitle}</h2>}
      {title && (
        <h2 className="font-display font-bold text-slate-900 dark:text-white text-base md:text-lg mb-4 sm:mb-6">
          {title}
        </h2>
      )}
      {children}
    </section>
  );
}

/**
 * 12. Reusable Page wrapper
 * Directs loading/error states, elegant layout transitions via Framer Motion, and focus resets
 */
export function PageWrapper({
  children,
  className = "",
  isLoading = false,
  isError = false,
  errorContent,
  onRetry,
}: {
  children: React.ReactNode;
  className?: string;
  isLoading?: boolean;
  isError?: boolean;
  errorContent?: React.ReactNode;
  onRetry?: () => void;
}) {
  const { language } = useLanguage();

  if (isError) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-fade-in" role="alert">
        {errorContent || (
          <div className="max-w-md space-y-4">
            <h3 className="text-lg font-bold text-rose-500">
              {language === "en" ? "Unable to load data" : "فشل تحميل البيانات"}
            </h3>
            <p className="text-xs text-slate-500">
              {language === "en" 
                ? "The connection timed out or an unexpected error occurred." 
                : "انتهت مهلة الاتصال أو حدث خطأ غير متوقع."}
            </p>
            {onRetry && (
              <button
                onClick={onRetry}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-500 transition-colors shadow-sm"
              >
                {language === "en" ? "Retry Operation" : "إعادة المحاولة"}
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={`min-h-full flex flex-col space-y-6 ${className}`}
    >
      {isLoading ? (
        <div className="flex-1 flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs text-slate-400 font-medium">
              {language === "en" ? "Loading workspace..." : "جاري تحميل مساحة العمل..."}
            </span>
          </div>
        </div>
      ) : (
        children
      )}
    </motion.div>
  );
}
