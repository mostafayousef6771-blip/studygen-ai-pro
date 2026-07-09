import { IAuthProvider, AuthUser, AuthProviderType } from "../types";

export class ClerkAuthProvider implements IAuthProvider {
  readonly name: AuthProviderType = "clerk";
  private clerkInstance: any = null;
  private currentAuthUser: AuthUser | null = null;

  constructor(private config: any) {}

  async initialize(): Promise<void> {
    if (!this.config?.publishableKey) {
      throw new Error("Clerk Publishable Key is missing in AuthConfig.");
    }

    try {
      // Dynamic loading representing a future standard Clerk React hook integration
      const pkg = "@clerk/clerk-react";
      const clerkModule = await import(/* @vite-ignore */ pkg);
      // In Clerk, the window.Clerk or hook handles state. The adapter wraps it.
      this.clerkInstance = (window as any).Clerk || clerkModule.Clerk;
      if (this.clerkInstance?.user) {
        this.currentAuthUser = this.mapClerkUser(this.clerkInstance.user);
      }
    } catch (err) {
      console.warn("Clerk React SDK is not installed. To activate Clerk Auth, run: npm install @clerk/clerk-react");
    }
  }

  private mapClerkUser(clerkUser: any): AuthUser {
    return {
      uid: clerkUser.id,
      email: clerkUser.primaryEmailAddress?.emailAddress || null,
      emailVerified: clerkUser.primaryEmailAddress?.verification?.status === "verified",
      displayName: clerkUser.fullName || clerkUser.username || null,
      photoURL: clerkUser.imageUrl || null,
      providerId: "clerk",
      createdAt: clerkUser.createdAt ? new Date(clerkUser.createdAt).toISOString() : undefined,
      lastLoginAt: clerkUser.lastSignInAt ? new Date(clerkUser.lastSignInAt).toISOString() : undefined,
      rawUser: clerkUser,
    };
  }

  async signInWithEmail(email: string, password: string): Promise<AuthUser> {
    if (!this.clerkInstance) {
      throw new Error("Clerk SDK is not initialized. Ensure '@clerk/clerk-react' is loaded.");
    }

    try {
      const signInAttempt = await this.clerkInstance.client.signIn.create({
        identifier: email,
        password,
      });

      if (signInAttempt.status === "complete") {
        await this.clerkInstance.setActive({ session: signInAttempt.createdSessionId });
        this.currentAuthUser = this.mapClerkUser(this.clerkInstance.user);
        return this.currentAuthUser;
      }
      throw new Error(`Clerk sign-in status: ${signInAttempt.status}`);
    } catch (error: any) {
      throw new Error(error?.message || "Failed to sign in via Clerk.");
    }
  }

  async signUpWithEmail(email: string, password: string, displayName?: string): Promise<AuthUser> {
    if (!this.clerkInstance) {
      throw new Error("Clerk SDK is not initialized.");
    }

    try {
      const signUpAttempt = await this.clerkInstance.client.signUp.create({
        emailAddress: email,
        password,
        firstName: displayName?.split(" ")[0],
        lastName: displayName?.split(" ").slice(1).join(" "),
      });

      if (signUpAttempt.status === "complete") {
        await this.clerkInstance.setActive({ session: signUpAttempt.createdSessionId });
        this.currentAuthUser = this.mapClerkUser(this.clerkInstance.user);
        return this.currentAuthUser;
      }
      throw new Error(`Clerk sign-up status: ${signUpAttempt.status}. Verification might be required.`);
    } catch (error: any) {
      throw new Error(error?.message || "Failed to sign up via Clerk.");
    }
  }

  async signInWithOAuth(providerId: "google" | "github" | "microsoft"): Promise<AuthUser> {
    if (!this.clerkInstance) {
      throw new Error("Clerk SDK is not initialized.");
    }

    try {
      const clerkProviderMap: Record<string, string> = {
        google: "oauth_google",
        github: "oauth_github",
        microsoft: "oauth_microsoft"
      };

      await this.clerkInstance.client.signIn.authenticateWithRedirect({
        strategy: clerkProviderMap[providerId] || "oauth_google",
        redirectUrl: window.location.origin,
        redirectUrlComplete: window.location.origin
      });

      throw new Error("Clerk OAuth redirect initiated.");
    } catch (error: any) {
      throw new Error(error?.message || "OAuth initiation failed.");
    }
  }

  async signOut(): Promise<void> {
    if (!this.clerkInstance) return;
    await this.clerkInstance.signOut();
    this.currentAuthUser = null;
  }

  onAuthStateChanged(callback: (user: AuthUser | null) => void): () => void {
    if (!this.clerkInstance) {
      callback(null);
      return () => {};
    }

    // Clerk exposes a listener for active session state changes
    return this.clerkInstance.addListener((resources: any) => {
      const user = resources.user;
      if (user) {
        this.currentAuthUser = this.mapClerkUser(user);
        callback(this.currentAuthUser);
      } else {
        this.currentAuthUser = null;
        callback(null);
      }
    });
  }

  getCurrentUser(): AuthUser | null {
    return this.currentAuthUser;
  }

  async getIdToken(): Promise<string | null> {
    if (!this.clerkInstance || !this.clerkInstance.session) return null;
    return this.clerkInstance.session.getToken();
  }
}
