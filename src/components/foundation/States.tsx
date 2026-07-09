import React from "react";
import { AlertTriangle, Database, RefreshCw } from "lucide-react";
import { useLanguage } from "../../providers/LanguageProvider";

/**
 * 13. Global Empty State component
 * Displays vector illustration, title, subtitle and dual button actions in bilingual layouts
 */
export function EmptyState({
  title,
  description,
  icon: Icon = Database,
  actionText,
  onAction,
  secondaryActionText,
  onSecondaryAction,
  className = "",
}: {
  title?: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
  actionText?: string;
  onAction?: () => void;
  secondaryActionText?: string;
  onSecondaryAction?: () => void;
  className?: string;
}) {
  const { t, language } = useLanguage();

  return (
    <div className={`flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/10 ${className}`}>
      <div className="p-4 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-600 mb-4 sm:mb-5">
        <Icon className="w-8 h-8" />
      </div>
      
      <h3 className="font-display font-bold text-slate-900 dark:text-white text-base sm:text-lg mb-2">
        {title || t.emptyStateTitle}
      </h3>
      
      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed mb-6">
        {description || t.emptyStateDesc}
      </p>

      {/* Dynamic Action Buttons */}
      {(onAction || onSecondaryAction) && (
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
          {onSecondaryAction && secondaryActionText && (
            <button
              onClick={onSecondaryAction}
              className="w-full sm:w-auto px-5 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
            >
              {secondaryActionText}
            </button>
          )}

          {onAction && actionText && (
            <button
              onClick={onAction}
              className="w-full sm:w-auto px-5 py-2.5 text-xs font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-500 transition-colors shadow-sm shadow-indigo-600/10"
            >
              {actionText}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * 14. Global Loading Skeleton component
 * Flexible, fluid skeletal blocks for diverse UI sections (chat, list, card grid)
 */
export function LoadingSkeleton({
  variant = "card",
  count = 1,
  className = "",
}: {
  variant?: "card" | "list" | "chat" | "heading";
  count?: number;
  className?: string;
}) {
  const items = Array.from({ length: count });

  const renderSkeleton = (index: number) => {
    switch (variant) {
      case "chat":
        return (
          <div key={index} className="flex gap-4 items-start max-w-xl animate-pulse">
            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex-shrink-0" />
            <div className="flex-1 space-y-2 mt-1">
              <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-sm w-1/4" />
              <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-md w-full" />
              <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-md w-4/5" />
            </div>
          </div>
        );
      case "list":
        return (
          <div key={index} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/10 animate-pulse">
            <div className="flex-1 space-y-2.5 min-w-0 pr-4">
              <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-md w-1/3" />
              <div className="h-2.5 bg-slate-200 dark:bg-slate-800 rounded-md w-1/4" />
            </div>
            <div className="w-8 h-8 bg-slate-200 dark:bg-slate-800 rounded-lg flex-shrink-0" />
          </div>
        );
      case "heading":
        return (
          <div key={index} className="space-y-2.5 animate-pulse">
            <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-md w-1/4" />
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-sm w-1/2" />
          </div>
        );
      case "card":
      default:
        return (
          <div key={index} className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4 animate-pulse">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800" />
              <div className="space-y-1.5 flex-1">
                <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-md w-2/3" />
                <div className="h-2.5 bg-slate-200 dark:bg-slate-800 rounded-md w-1/3" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-md w-full" />
              <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-md w-5/6" />
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between">
              <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-md w-1/4" />
              <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-md w-1/6" />
            </div>
          </div>
        );
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {items.map((_, i) => renderSkeleton(i))}
    </div>
  );
}

/**
 * 15. Global Error State component
 * Accessible, clear role="alert" message panel with custom refresh callback triggers
 */
export function ErrorState({
  title,
  message,
  onRetry,
  className = "",
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}) {
  const { language } = useLanguage();

  return (
    <div
      role="alert"
      className={`p-6 rounded-2xl border border-rose-500/20 bg-rose-50/50 dark:bg-rose-950/10 flex flex-col items-center justify-center text-center max-w-lg mx-auto ${className}`}
    >
      <div className="p-3 rounded-full bg-rose-500/10 text-rose-500 mb-4 animate-bounce">
        <AlertTriangle className="w-6 h-6" />
      </div>

      <h3 className="font-display font-bold text-slate-900 dark:text-white text-base mb-2">
        {title || (language === "en" ? "System Error" : "خطأ في النظام")}
      </h3>

      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-5 max-w-xs">
        {message || (language === "en" 
          ? "The request failed due to resource exhaustion or server error." 
          : "فشل إرسال الطلب بسبب نقص الموارد أو مشكلة في الخادم.")}
      </p>

      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl text-white bg-rose-600 hover:bg-rose-500 transition-colors shadow-sm shadow-rose-600/10"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{language === "en" ? "Retry Request" : "إعادة المحاولة"}</span>
        </button>
      )}
    </div>
  );
}
