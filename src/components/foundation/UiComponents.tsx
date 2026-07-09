import React, { useState, useRef, useEffect } from "react";
import { 
  Check, 
  ChevronDown, 
  Search, 
  Upload, 
  File, 
  X, 
  AlertCircle, 
  HelpCircle, 
  Info, 
  AlertTriangle, 
  CheckCircle, 
  ChevronRight, 
  Command, 
  Loader2 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// ==========================================
// 1. BUTTON COMPONENT
// ==========================================
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "success";
  size?: "xs" | "sm" | "md" | "lg";
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className = "",
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyle =
      "inline-flex items-center justify-center font-semibold transition-all rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/40 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]";

    const variants = {
      primary: "bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm shadow-indigo-600/10",
      secondary: "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700",
      outline: "border border-slate-200 dark:border-slate-800 bg-transparent text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900",
      ghost: "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900",
      danger: "bg-rose-600 hover:bg-rose-500 text-white shadow-sm shadow-rose-600/10",
      success: "bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm shadow-emerald-600/10",
    };

    const sizes = {
      xs: "px-2.5 py-1.5 text-[10px]",
      sm: "px-3.5 py-2 text-xs",
      md: "px-4.5 py-2.5 text-xs sm:text-sm",
      lg: "px-6 py-3 text-sm sm:text-base",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
        ) : leftIcon ? (
          <span className="mr-1.5 flex items-center">{leftIcon}</span>
        ) : null}
        {children}
        {!isLoading && rightIcon ? (
          <span className="ml-1.5 flex items-center">{rightIcon}</span>
        ) : null}
      </button>
    );
  }
);
Button.displayName = "Button";

// ==========================================
// 2. INPUT COMPONENT
// ==========================================
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", label, error, helperText, leftIcon, rightIcon, id, type = "text", ...props }, ref) => {
    return (
      <div className="w-full space-y-1.5 text-start">
        {label && (
          <label htmlFor={id} className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {label}
          </label>
        )}
        <div className="relative rounded-xl shadow-xs">
          {leftIcon && (
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={id}
            type={type}
            className={`w-full px-4 py-3 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all
              ${leftIcon ? "pl-10" : ""}
              ${rightIcon ? "pr-10" : ""}
              ${error ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500" : ""}
              ${className}`}
            {...props}
          />
          {rightIcon && (
            <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
              {rightIcon}
            </div>
          )}
        </div>
        {error ? (
          <p className="text-[11px] font-semibold text-rose-500 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{error}</span>
          </p>
        ) : helperText ? (
          <p className="text-[11px] text-slate-450 dark:text-slate-500">{helperText}</p>
        ) : null}
      </div>
    );
  }
);
Input.displayName = "Input";

// ==========================================
// 3. TEXTAREA COMPONENT
// ==========================================
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className = "", label, error, helperText, id, rows = 4, ...props }, ref) => {
    return (
      <div className="w-full space-y-1.5 text-start">
        {label && (
          <label htmlFor={id} className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={id}
          rows={rows}
          className={`w-full px-4 py-3 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all
            ${error ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500" : ""}
            ${className}`}
          {...props}
        />
        {error ? (
          <p className="text-[11px] font-semibold text-rose-500 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{error}</span>
          </p>
        ) : helperText ? (
          <p className="text-[11px] text-slate-450 dark:text-slate-500">{helperText}</p>
        ) : null}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";

// ==========================================
// 4. SELECT COMPONENT
// ==========================================
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options: { value: string; label: string }[];
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className = "", label, error, helperText, options, id, ...props }, ref) => {
    return (
      <div className="w-full space-y-1.5 text-start">
        {label && (
          <label htmlFor={id} className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={id}
            className={`w-full appearance-none px-4 py-3 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all pr-10
              ${error ? "border-rose-500 focus:ring-rose-500/20 focus:border-rose-550" : ""}
              ${className}`}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>
        {error ? (
          <p className="text-[11px] font-semibold text-rose-500 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{error}</span>
          </p>
        ) : helperText ? (
          <p className="text-[11px] text-slate-450 dark:text-slate-500">{helperText}</p>
        ) : null}
      </div>
    );
  }
);
Select.displayName = "Select";

// ==========================================
// 5. DROPDOWN COMPONENT
// ==========================================
interface DropdownProps {
  trigger: React.ReactNode;
  items: {
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
    isDanger?: boolean;
  }[];
  align?: "left" | "right";
}

export function Dropdown({ trigger, items, align = "right" }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  return (
    <div ref={dropdownRef} className="relative inline-block text-left">
      <div onClick={() => setIsOpen(!isOpen)} className="cursor-pointer">
        {trigger}
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 5 }}
            transition={{ duration: 0.15 }}
            className={`absolute z-50 mt-1.5 w-48 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg p-1.5 focus:outline-none
              ${align === "right" ? "right-0" : "left-0"}`}
          >
            <div className="flex flex-col gap-1">
              {items.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    item.onClick();
                    setIsOpen(false);
                  }}
                  className={`flex items-center gap-2 w-full text-start px-3 py-2 text-xs font-semibold rounded-lg transition-colors
                    ${
                      item.isDanger
                        ? "text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                        : "text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                >
                  {item.icon && <span className="flex-shrink-0">{item.icon}</span>}
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ==========================================
// 6. CHECKBOX COMPONENT
// ==========================================
interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className = "", label, error, id, ...props }, ref) => {
    const defaultId = id || React.useId();
    return (
      <div className="space-y-1 text-start">
        <label htmlFor={defaultId} className="inline-flex items-center gap-2.5 cursor-pointer select-none">
          <div className="relative flex items-center">
            <input
              ref={ref}
              id={defaultId}
              type="checkbox"
              className="peer sr-only"
              {...props}
            />
            <div className="w-5 h-5 rounded-md border border-slate-300 dark:border-slate-750 bg-white dark:bg-slate-900 transition-all peer-checked:bg-indigo-650 peer-checked:border-indigo-650 peer-focus:ring-2 peer-focus:ring-indigo-500/20 flex items-center justify-center">
              <Check className="w-3.5 h-3.5 text-white scale-0 peer-checked:scale-100 transition-transform stroke-[3px]" />
            </div>
          </div>
          {label && (
            <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium">
              {label}
            </span>
          )}
        </label>
        {error && (
          <p className="text-[10px] text-rose-500 font-semibold pl-7">{error}</p>
        )}
      </div>
    );
  }
);
Checkbox.displayName = "Checkbox";

// ==========================================
// 7. RADIO COMPONENT
// ==========================================
interface RadioProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(
  ({ className = "", label, id, ...props }, ref) => {
    const defaultId = id || React.useId();
    return (
      <label htmlFor={defaultId} className="inline-flex items-center gap-2.5 cursor-pointer select-none text-start">
        <div className="relative flex items-center">
          <input
            ref={ref}
            id={defaultId}
            type="radio"
            className="peer sr-only"
            {...props}
          />
          <div className="w-5 h-5 rounded-full border border-slate-300 dark:border-slate-750 bg-white dark:bg-slate-900 transition-all peer-checked:border-indigo-600 flex items-center justify-center peer-focus:ring-2 peer-focus:ring-indigo-500/20">
            <div className="w-2.5 h-2.5 rounded-full bg-indigo-600 scale-0 peer-checked:scale-100 transition-transform" />
          </div>
        </div>
        {label && (
          <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium">
            {label}
          </span>
        )}
      </label>
    );
  }
);
Radio.displayName = "Radio";

// ==========================================
// 8. SWITCH COMPONENT
// ==========================================
interface SwitchProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
  ({ className = "", label, id, ...props }, ref) => {
    const defaultId = id || React.useId();
    return (
      <label htmlFor={defaultId} className="inline-flex items-center gap-3 cursor-pointer select-none text-start">
        <div className="relative flex items-center">
          <input
            ref={ref}
            id={defaultId}
            type="checkbox"
            className="peer sr-only"
            {...props}
          />
          <div className="w-9 h-5 rounded-full bg-slate-200 dark:bg-slate-800 transition-colors peer-checked:bg-indigo-600 peer-focus:ring-2 peer-focus:ring-indigo-500/20 relative">
            <div className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-4" />
          </div>
        </div>
        {label && (
          <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium">
            {label}
          </span>
        )}
      </label>
    );
  }
);
Switch.displayName = "Switch";

// ==========================================
// 9. BADGE COMPONENT
// ==========================================
interface BadgeProps {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "success" | "warning" | "danger" | "neutral";
  className?: string;
}

export function Badge({ children, variant = "neutral", className = "" }: BadgeProps) {
  const styles = {
    primary: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/10",
    secondary: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/10",
    success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/10",
    warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/10",
    danger: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/10",
    neutral: "bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/10",
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${styles[variant]} ${className}`}>
      {children}
    </span>
  );
}

// ==========================================
// 10. AVATAR COMPONENT
// ==========================================
interface AvatarProps {
  src?: string;
  alt?: string;
  initials?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Avatar({ src, alt = "avatar", initials, size = "md", className = "" }: AvatarProps) {
  const sizes = {
    sm: "w-7 h-7 text-[10px]",
    md: "w-10 h-10 text-xs",
    lg: "w-14 h-14 text-sm font-bold",
  };

  return (
    <div className={`relative flex items-center justify-center rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex-shrink-0 ${sizes[size]} ${className}`}>
      {src ? (
        <img src={src} alt={alt} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
      ) : (
        <span className="font-mono font-bold text-slate-600 dark:text-slate-350">{initials || "U"}</span>
      )}
    </div>
  );
}

// ==========================================
// 11. TOOLTIP COMPONENT
// ==========================================
interface TooltipProps {
  children: React.ReactNode;
  content: string;
  position?: "top" | "bottom" | "left" | "right";
}

export function Tooltip({ children, content, position = "top" }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);

  const placements = {
    top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
    bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
    left: "right-full top-1/2 -translate-y-1/2 mr-2",
    right: "left-full top-1/2 -translate-y-1/2 ml-2",
  };

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onFocus={() => setIsVisible(true)}
      onBlur={() => setIsVisible(false)}
    >
      {children}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={`absolute z-50 pointer-events-none ${placements[position]}`}
          >
            <div className="bg-slate-900 dark:bg-slate-950 text-white text-[10px] sm:text-xs font-semibold px-2.5 py-1.5 rounded-lg shadow-md whitespace-nowrap border border-slate-800">
              {content}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ==========================================
// 12. POPOVER COMPONENT
// ==========================================
interface PopoverProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
}

export function Popover({ trigger, children }: PopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  return (
    <div ref={popoverRef} className="relative inline-block text-left">
      <div onClick={() => setIsOpen(!isOpen)} className="cursor-pointer">
        {trigger}
      </div>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="absolute right-0 z-50 mt-2 w-72 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl p-4 focus:outline-none"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ==========================================
// 13. CARD COMPONENT
// ==========================================
interface CardProps {
  children: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export function Card({ children, title, description, footer, className = "" }: CardProps) {
  return (
    <div className={`p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4 ${className}`}>
      {(title || description) && (
        <div className="space-y-1 text-start">
          {title && <h3 className="font-display font-bold text-slate-900 dark:text-white text-base">{title}</h3>}
          {description && <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{description}</p>}
        </div>
      )}
      <div className="text-start">{children}</div>
      {footer && (
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-start flex justify-end gap-2 text-xs">
          {footer}
        </div>
      )}
    </div>
  );
}

// ==========================================
// 14. DIALOG COMPONENT
// ==========================================
interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function Dialog({ isOpen, onClose, title, children, footer }: DialogProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 focus:outline-none z-10 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 text-start">
              <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">{title}</h3>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-start text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-h-[60vh] overflow-y-auto pr-1">
              {children}
            </div>
            {footer && (
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// ==========================================
// 15. ALERT COMPONENT
// ==========================================
interface AlertProps {
  children: React.ReactNode;
  variant?: "info" | "success" | "warning" | "error";
  title?: string;
  className?: string;
}

export function Alert({ children, variant = "info", title, className = "" }: AlertProps) {
  const styles = {
    info: {
      bg: "bg-indigo-50/50 dark:bg-indigo-950/10 border-indigo-500/20 text-indigo-950 dark:text-indigo-200",
      icon: <Info className="w-5 h-5 text-indigo-500 flex-shrink-0" />,
    },
    success: {
      bg: "bg-emerald-50/50 dark:bg-emerald-950/10 border-emerald-500/20 text-emerald-950 dark:text-emerald-200",
      icon: <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />,
    },
    warning: {
      bg: "bg-amber-50/50 dark:bg-amber-950/10 border-amber-500/20 text-amber-950 dark:text-amber-200",
      icon: <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />,
    },
    error: {
      bg: "bg-rose-50/50 dark:bg-rose-950/10 border-rose-500/20 text-rose-950 dark:text-rose-200",
      icon: <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />,
    },
  };

  return (
    <div className={`p-4 rounded-xl border flex gap-3 text-start ${styles[variant].bg} ${className}`}>
      <div className="mt-0.5">{styles[variant].icon}</div>
      <div className="space-y-1 flex-1">
        {title && <h4 className="font-bold text-xs sm:text-sm">{title}</h4>}
        <div className="text-xs leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

// ==========================================
// 16. TABS COMPONENT
// ==========================================
interface TabItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

interface TabsProps {
  tabs: TabItem[];
  activeTabId?: string;
  onChange?: (id: string) => void;
}

export function Tabs({ tabs, activeTabId, onChange }: TabsProps) {
  const [internalActiveId, setInternalActiveId] = useState(tabs[0]?.id);
  const activeId = activeTabId || internalActiveId;

  const handleTabClick = (id: string) => {
    if (!activeTabId) setInternalActiveId(id);
    if (onChange) onChange(id);
  };

  const activeContent = tabs.find((t) => t.id === activeId)?.content;

  return (
    <div className="w-full space-y-4">
      <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto gap-4 no-scrollbar">
        {tabs.map((tab) => {
          const isActive = tab.id === activeId;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`relative py-3 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors focus:outline-none
                ${isActive ? "text-indigo-600 dark:text-indigo-400" : "text-slate-450 hover:text-slate-800 dark:hover:text-slate-200"}`}
            >
              {tab.label}
              {isActive && (
                <motion.div
                  layoutId="tab-underline"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 dark:bg-indigo-400"
                />
              )}
            </button>
          );
        })}
      </div>
      <div className="animate-fade-in">{activeContent}</div>
    </div>
  );
}

// ==========================================
// 17. ACCORDION COMPONENT
// ==========================================
interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
}

export function Accordion({ items }: { items: AccordionItem[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  const toggleOpen = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <div className="w-full border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="w-full text-start">
            <button
              onClick={() => toggleOpen(item.id)}
              className="w-full flex items-center justify-between p-4 font-semibold text-xs sm:text-sm text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
            >
              <span>{item.title}</span>
              <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden bg-slate-50/50 dark:bg-slate-950/20"
                >
                  <div className="p-4 border-t border-slate-100 dark:border-slate-800/80 text-xs sm:text-sm text-slate-600 dark:text-slate-350 leading-relaxed">
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

// ==========================================
// 18. PROGRESS COMPONENT
// ==========================================
interface ProgressProps {
  value: number; // 0 to 100
  size?: "sm" | "md";
  className?: string;
}

export function Progress({ value, size = "sm", className = "" }: ProgressProps) {
  const clampedValue = Math.min(100, Math.max(0, value));

  const sizes = {
    sm: "h-1.5",
    md: "h-3",
  };

  return (
    <div className={`w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden relative ${sizes[size]} ${className}`}>
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${clampedValue}%` }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-indigo-600"
      />
    </div>
  );
}

// ==========================================
// 19. SPINNER COMPONENT
// ==========================================
export function Spinner({ size = "md", className = "" }: { size?: "sm" | "md" | "lg"; className?: string }) {
  const sizes = {
    sm: "w-4 h-4 border-2",
    md: "w-8 h-8 border-3",
    lg: "w-12 h-12 border-4",
  };

  return (
    <div className={`border-slate-200 dark:border-slate-800 border-t-indigo-500 rounded-full animate-spin ${sizes[size]} ${className}`} />
  );
}

// ==========================================
// 20. DIVIDER COMPONENT
// ==========================================
export function Divider({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return (
    <div className={`relative flex py-3 items-center w-full select-none ${className}`}>
      <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
      {children && (
        <span className="flex-shrink mx-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          {children}
        </span>
      )}
      {children && <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />}
    </div>
  );
}

// ==========================================
// 21. BREADCRUMB COMPONENT
// ==========================================
interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
  active?: boolean;
}

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex overflow-x-auto py-1 no-scrollbar text-start">
      <ol className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <React.Fragment key={idx}>
              {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
              <li className="flex items-center">
                {item.active || isLast ? (
                  <span className="text-indigo-600 dark:text-indigo-400 cursor-default">
                    {item.label}
                  </span>
                ) : (
                  <button
                    onClick={item.onClick}
                    className="hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
                  >
                    {item.label}
                  </button>
                )}
              </li>
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

// ==========================================
// 22. PAGINATION COMPONENT
// ==========================================
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex items-center justify-center gap-1.5 py-4">
      <button
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-900 disabled:opacity-40"
      >
        Prev
      </button>

      {pages.map((p) => {
        const isCurrent = p === currentPage;
        return (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={`w-8 h-8 rounded-lg text-xs font-bold border transition-all
              ${
                isCurrent
                  ? "bg-indigo-650 border-indigo-650 text-white"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-450 hover:bg-slate-50"
              }`}
          >
            {p}
          </button>
        );
      })}

      <button
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-900 disabled:opacity-40"
      >
        Next
      </button>
    </div>
  );
}

// ==========================================
// 23. SEARCH INPUT COMPONENT
// ==========================================
interface SearchInputProps {
  className?: string;
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClear?: () => void;
}

export function SearchInput({ className = "", onClear, value, onChange, ...props }: SearchInputProps) {
  return (
    <div className="relative w-full text-start">
      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
        <Search className="w-4 h-4" />
      </div>
      <input
        type="text"
        value={value}
        onChange={onChange}
        className={`w-full pl-10 pr-10 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all ${className}`}
        {...props}
      />
      {value && onClear && (
        <button
          type="button"
          onClick={onClear}
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

// ==========================================
// 24. COMMAND PALETTE COMPONENT
// ==========================================
interface CommandItem {
  id: string;
  title: string;
  shortcut?: string;
  icon?: React.ReactNode;
  action: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  items: CommandItem[];
}

export function CommandPalette({ isOpen, onClose, items }: CommandPaletteProps) {
  const [search, setSearch] = useState("");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const filteredItems = items.filter((item) =>
    item.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 sm:pt-28">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -20 }}
            className="relative w-full max-w-xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden focus:outline-none z-10"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-slate-800 text-start">
              <Command className="w-5 h-5 text-indigo-500" />
              <input
                autoFocus
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Type a command or search..."
                className="w-full text-sm bg-transparent outline-none text-slate-900 dark:text-white placeholder-slate-400"
              />
              <button onClick={onClose} className="p-1 rounded-md text-slate-400 hover:text-slate-650 text-[10px] font-bold border border-slate-200 dark:border-slate-800">
                ESC
              </button>
            </div>

            <div className="p-2 max-h-[300px] overflow-y-auto">
              {filteredItems.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  No commands or suggestions found.
                </div>
              ) : (
                <div className="flex flex-col gap-0.5">
                  {filteredItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        item.action();
                        onClose();
                      }}
                      className="flex items-center justify-between w-full p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 text-start group transition-all"
                    >
                      <div className="flex items-center gap-3">
                        {item.icon && <span className="text-slate-400 group-hover:text-indigo-500">{item.icon}</span>}
                        <span className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-350">{item.title}</span>
                      </div>
                      {item.shortcut && (
                        <span className="text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-950 px-1.5 py-0.5 rounded-sm">
                          {item.shortcut}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// ==========================================
// 25. EMPTY STATE COMPONENT
// ==========================================
interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ComponentType<{ className?: string }>;
  actionText?: string;
  onAction?: () => void;
  secondaryActionText?: string;
  onSecondaryAction?: () => void;
  className?: string;
}

export function EmptyStateCustom({
  title,
  description,
  icon: Icon = File,
  actionText,
  onAction,
  secondaryActionText,
  onSecondaryAction,
  className = "",
}: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/10 ${className}`}>
      <div className="p-4 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-600 mb-4 sm:mb-5">
        <Icon className="w-8 h-8 animate-pulse" />
      </div>
      <h3 className="font-display font-bold text-slate-900 dark:text-white text-base sm:text-lg mb-2">{title}</h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed mb-6">{description}</p>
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
              className="w-full sm:w-auto px-5 py-2.5 text-xs font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-500 transition-colors shadow-sm"
            >
              {actionText}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ==========================================
// 26. FILE DROPZONE COMPONENT
// ==========================================
interface FileDropzoneProps {
  label?: string;
  accept?: string;
  onFilesSelected: (files: File[]) => void;
  className?: string;
}

export function FileDropzone({ label, accept, onFilesSelected, className = "" }: FileDropzoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const processFiles = (filesList: FileList | null) => {
    if (!filesList) return;
    const filesArray = Array.from(filesList);
    setSelectedFiles(filesArray);
    onFilesSelected(filesArray);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    processFiles(e.dataTransfer.files);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files);
  };

  const clearFiles = () => {
    setSelectedFiles([]);
    onFilesSelected([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className={`w-full text-start space-y-2 ${className}`}>
      {label && (
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {label}
        </span>
      )}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer select-none transition-all
          ${
            isDragOver
              ? "border-indigo-500 bg-indigo-500/5 dark:bg-indigo-500/10 scale-[1.01]"
              : "border-slate-200 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-900/10"
          }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
          multiple
        />
        
        <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500 mb-3">
          <Upload className="w-5.5 h-5.5" />
        </div>

        <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
          Drag & drop your study files here, or <span className="text-indigo-600 dark:text-indigo-400">browse</span>
        </p>
        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
          Supports PDFs, CSVs, txt, and images (Max 12MB)
        </p>
      </div>

      {selectedFiles.length > 0 && (
        <div className="p-3 bg-slate-100/50 dark:bg-slate-900/45 rounded-xl border border-slate-250/20 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <File className="w-4 h-4 text-indigo-500 flex-shrink-0" />
            <span className="font-semibold text-slate-750 dark:text-slate-300 truncate">
              {selectedFiles.map((f) => f.name).join(", ")}
            </span>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              clearFiles();
            }}
            className="p-1 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
