import React from "react";
import { Sun, Moon, Globe } from "lucide-react";
import { Language, Theme } from "../types";

interface ControlsProps {
  language: Language;
  theme: Theme;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
}

export function ThemeLanguageControls({
  language,
  theme,
  onToggleLanguage,
  onToggleTheme,
}: ControlsProps) {
  return (
    <div className="flex items-center gap-2">
      {/* Language Toggle Button */}
      <button
        onClick={onToggleLanguage}
        className="p-2.5 rounded-xl transition-all duration-300 flex items-center gap-2 text-sm font-medium
          bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700
          text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
        aria-label="Toggle Language"
      >
        <Globe className="w-4 h-4" />
        <span>{language === "en" ? "العربية" : "English"}</span>
      </button>

      {/* Theme Toggle Button */}
      <button
        onClick={onToggleTheme}
        className="p-2.5 rounded-xl transition-all duration-300 flex items-center justify-center
          bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700
          text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
        aria-label="Toggle Theme"
      >
        {theme === "light" ? (
          <Moon className="w-4 h-4" />
        ) : (
          <Sun className="w-4 h-4" />
        )}
      </button>
    </div>
  );
}
