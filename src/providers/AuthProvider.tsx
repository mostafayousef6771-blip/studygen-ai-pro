import React, { createContext, useContext, useState, useCallback } from "react";
import { AuthUser, AuthState, AuthProviderType } from "../auth/types";

interface AuthContextType {
  user: AuthUser | null;
  state: AuthState;
  error: string | null;
  activeProvider: AuthProviderType;
  signInWithEmail: (email: string, password: string) => Promise<AuthUser>;
  signUpWithEmail: (email: string, password: string, displayName?: string) => Promise<AuthUser>;
  signInWithOAuth: (provider: "google" | "github" | "microsoft") => Promise<AuthUser>;
  signOut: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  switchProvider: (type: AuthProviderType) => void;
  signInDeveloperPreview?: () => Promise<AuthUser>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const guestUser: AuthUser = {
  uid: "guest_user",
  email: "guest@studygen.local",
  emailVerified: true,
  displayName: "Guest Scholar",
  photoURL: "https://api.dicebear.com/7.x/initials/svg?seed=Guest",
  providerId: "local",
  createdAt: new Date().toISOString(),
  lastLoginAt: new Date().toISOString(),
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user] = useState<AuthUser | null>(guestUser);
  const [state] = useState<AuthState>("authenticated");
  const [error] = useState<string | null>(null);
  const [activeProvider] = useState<AuthProviderType>("local");

  const signInWithEmail = useCallback(async (): Promise<AuthUser> => {
    return guestUser;
  }, []);

  const signUpWithEmail = useCallback(async (): Promise<AuthUser> => {
    return guestUser;
  }, []);

  const signInWithOAuth = useCallback(async (): Promise<AuthUser> => {
    return guestUser;
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    localStorage.removeItem("studygen_chats");
    localStorage.removeItem("studygen_active_chat");
    localStorage.removeItem("studygen_summaries");
    localStorage.removeItem("studygen_quizzes");
    localStorage.removeItem("studygen_flashcards");
    localStorage.removeItem("studygen_study_plans");
    localStorage.removeItem("studygen_documents");
    localStorage.removeItem("studygen_activities");
    localStorage.removeItem("studygen_explanations");
    localStorage.removeItem("studygen_knowledge_nodes");
    window.location.reload();
  }, []);

  const getIdToken = useCallback(async (): Promise<string | null> => {
    return "guest-token-id-12345";
  }, []);

  const switchProvider = useCallback(() => {}, []);

  const signInDeveloperPreview = useCallback(async (): Promise<AuthUser> => {
    return guestUser;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        state,
        error,
        activeProvider,
        signInWithEmail,
        signUpWithEmail,
        signInWithOAuth,
        signOut,
        getIdToken,
        switchProvider,
        signInDeveloperPreview,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
