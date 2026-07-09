import React, { useEffect } from "react";
import { useAuth } from "../../providers/AuthProvider";
import { useRouter } from "../../providers/RouterProvider";
import { motion } from "motion/react";
import { Sparkles } from "lucide-react";

interface GuestRouteProps {
  children: React.ReactNode;
}

export function GuestRoute({ children }: GuestRouteProps) {
  const { state } = useAuth();
  const { navigateTo } = useRouter();

  useEffect(() => {
    if (state === "authenticated") {
      navigateTo("dashboard");
    }
  }, [state, navigateTo]);

  if (state === "initializing" || state === "loading") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 space-y-4 bg-slate-50 dark:bg-slate-950">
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
      </div>
    );
  }

  // If authenticated, we render null as the user is being navigated to dashboard in useEffect
  return state === "authenticated" ? null : <>{children}</>;
}
