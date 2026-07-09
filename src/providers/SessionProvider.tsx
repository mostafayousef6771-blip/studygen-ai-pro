import React, { createContext, useContext, useState, useCallback } from "react";
import { useAuth } from "./AuthProvider";
import { useToast } from "./ToastProvider";

interface SessionContextType {
  rememberMe: boolean;
  setRememberMe: (value: boolean) => void;
  isSessionExpired: boolean;
  triggerSessionExpiration: () => void;
  logout: () => Promise<void>;
  extendSession: () => void;
  sessionTimeRemaining: number | null;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const { showToast } = useToast();
  const [rememberMe, setRememberMeState] = useState<boolean>(true);

  const setRememberMe = useCallback((value: boolean) => {
    setRememberMeState(value);
  }, []);

  const triggerSessionExpiration = useCallback(() => {
    // No expiration in guest workspace
  }, []);

  const logout = useCallback(async () => {
    showToast("Guest session is fully persistent in your browser local storage.", "info");
  }, [showToast]);

  const extendSession = useCallback(() => {}, []);

  return (
    <SessionContext.Provider
      value={{
        rememberMe,
        setRememberMe,
        isSessionExpired: false,
        triggerSessionExpiration,
        logout,
        extendSession,
        sessionTimeRemaining: null,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used within a SessionProvider");
  }
  return context;
}
