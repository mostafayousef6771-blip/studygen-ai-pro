import React from "react";

interface TypographyProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
}

/**
 * 7. Global Typography System
 * High-performance semantic heading controls matching displays (Space Grotesk, Outfit) and paragraphs
 */

export function Heading({
  level = 1,
  children,
  className = "",
  id,
}: TypographyProps & { level?: 1 | 2 | 3 | 4 | 5 }) {
  const baseClass = "font-display font-bold tracking-tight text-slate-900 dark:text-white";
  
  const classes = {
    1: "text-2xl sm:text-3xl md:text-4xl leading-tight",
    2: "text-xl sm:text-2xl md:text-3xl leading-snug",
    3: "text-lg sm:text-xl md:text-2xl leading-normal",
    4: "text-base sm:text-lg md:text-xl leading-normal",
    5: "text-sm sm:text-base leading-normal",
  };

  const Tag = `h${level}` as React.ElementType;

  return (
    <Tag id={id} className={`${baseClass} ${classes[level]} ${className}`}>
      {children}
    </Tag>
  );
}

export function Text({
  children,
  variant = "body",
  className = "",
  id,
}: TypographyProps & { variant?: "body" | "lead" | "meta" | "mono" }) {
  const classes = {
    lead: "text-sm sm:text-base text-slate-600 dark:text-slate-350 leading-relaxed font-normal",
    body: "text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed",
    meta: "text-[10px] sm:text-xs text-slate-450 dark:text-slate-500 font-medium",
    mono: "text-xs text-slate-500 dark:text-slate-450 font-mono tracking-normal leading-normal",
  };

  return (
    <p id={id} className={`${classes[variant]} ${className}`}>
      {children}
    </p>
  );
}

/**
 * 6. Global Design Tokens: Glass Panel
 */
export function GlassCard({
  children,
  className = "",
  onClick,
  id,
}: TypographyProps & { onClick?: () => void }) {
  return (
    <div
      id={id}
      onClick={onClick}
      className={`glass-panel border border-slate-200/40 dark:border-slate-800/40 p-5 rounded-2xl backdrop-blur-xl shadow-xs transition-all duration-300 ${
        onClick ? "cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-md" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
