import React from "react";
import { useAuth } from "../../providers/AuthProvider";

interface AuthGateProps {
  children: React.ReactNode;
}

/**
 * Renders children only when the user is signed in/authenticated.
 */
export function SignedIn({ children }: AuthGateProps) {
  const { state } = useAuth();
  if (state === "authenticated") {
    return <>{children}</>;
  }
  return null;
}

/**
 * Renders children only when the user is signed out/unauthenticated.
 */
export function SignedOut({ children }: AuthGateProps) {
  const { state } = useAuth();
  if (state === "unauthenticated" || state === "error") {
    return <>{children}</>;
  }
  return null;
}

/**
 * Renders children only when the authentication state is loading.
 */
export function AuthLoading({ children }: AuthGateProps) {
  const { state } = useAuth();
  if (state === "loading") {
    return <>{children}</>;
  }
  return null;
}
