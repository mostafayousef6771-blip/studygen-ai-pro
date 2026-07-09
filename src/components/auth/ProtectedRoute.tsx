import React from "react";
import { useAuth } from "../../providers/AuthProvider";
import { useLanguage } from "../../providers/LanguageProvider";
import { useRouter } from "../../providers/RouterProvider";
import { useToast } from "../../providers/ToastProvider";
import { motion } from "motion/react";
import { Lock, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "../foundation/UiComponents";

interface ProtectedRouteProps {
  children: React.ReactNode;
  fallbackPath?: string;
}

export function ProtectedRoute({ children, fallbackPath = "home" }: ProtectedRouteProps) {
  const { state } = useAuth();
  const { language } = useLanguage();
  const { navigateTo } = useRouter();
  const { showToast } = useToast();

  if (state === "loading" || state === "initializing") {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center p-6 space-y-4">
        <div className="relative">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            className="w-12 h-12 rounded-full border-t-2 border-r-2 border-indigo-650 dark:border-indigo-400"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
          </div>
        </div>
        <p className="text-xs font-mono text-slate-450 dark:text-slate-500 animate-pulse tracking-wider">
          {language === "en" 
            ? "VERIFYING CRYPTOGRAPHIC SESSION STATE..." 
            : "جاري التحقق من حالة الجلسة المشفرة..."}
        </p>
      </div>
    );
  }

  // Auto-redirect if unauthenticated
  if (state !== "authenticated") {
    // We run the navigation in a useEffect to avoid setting state during render
    return <RedirectToLogin />;
  }

  return <>{children}</>;
}

// Separate component to handle side effect clean redirection
function RedirectToLogin() {
  const { navigateTo } = useRouter();
  const { showToast } = useToast();
  const { language } = useLanguage();

  React.useEffect(() => {
    showToast(
      language === "en" 
        ? "Please sign in to access this page." 
        : "يرجى تسجيل الدخول للوصول إلى هذه الصفحة.",
      "info"
    );
    navigateTo("login");
  }, [navigateTo, showToast, language]);

  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="animate-pulse text-xs font-mono text-slate-400">
        REDIRECTING TO SECURE GATEWAY...
      </div>
    </div>
  );
}

