import { IAuthProvider, AuthUser, AuthProviderType } from "../types";

export class SupabaseAuthProvider implements IAuthProvider {
  readonly name: AuthProviderType = "supabase";
  private supabaseClient: any = null;
  private currentAuthUser: AuthUser | null = null;

  constructor(private config: any) {}

  async initialize(): Promise<void> {
    if (!this.config?.url || !this.config?.anonKey) {
      throw new Error("Supabase configuration (url and anonKey) is missing.");
    }

    try {
      // Dynamic import to prevent bundler errors if package is not yet in package.json
      const pkg = "@supabase/supabase-js";
      const { createClient } = await import(/* @vite-ignore */ pkg);
      this.supabaseClient = createClient(this.config.url, this.config.anonKey);
      
      const { data: { session } } = await this.supabaseClient.auth.getSession();
      if (session?.user) {
        this.currentAuthUser = this.mapSupabaseUser(session.user);
      }
    } catch (err) {
      // Friendly, actionable runtime instructions if package is missing
      console.warn("Supabase SDK is not installed. To activate Supabase Auth, run: npm install @supabase/supabase-js");
    }
  }

  private mapSupabaseUser(sbUser: any): AuthUser {
    return {
      uid: sbUser.id,
      email: sbUser.email || null,
      emailVerified: !!sbUser.email_confirmed_at,
      displayName: sbUser.user_metadata?.full_name || sbUser.email?.split("@")[0] || null,
      photoURL: sbUser.user_metadata?.avatar_url || null,
      providerId: "supabase",
      createdAt: sbUser.created_at,
      lastLoginAt: sbUser.last_sign_in_at,
      rawUser: sbUser,
    };
  }

  async signInWithEmail(email: string, password: string): Promise<AuthUser> {
    if (!this.supabaseClient) {
      throw new Error("Supabase Client is not initialized. Ensure '@supabase/supabase-js' is installed.");
    }

    const { data, error } = await this.supabaseClient.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw new Error(error.message);
    if (!data.user) throw new Error("Authentication failed: No user returned from Supabase.");

    this.currentAuthUser = this.mapSupabaseUser(data.user);
    return this.currentAuthUser;
  }

  async signUpWithEmail(email: string, password: string, displayName?: string): Promise<AuthUser> {
    if (!this.supabaseClient) {
      throw new Error("Supabase Client is not initialized.");
    }

    const { data, error } = await this.supabaseClient.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: displayName,
        },
      },
    });

    if (error) throw new Error(error.message);
    if (!data.user) throw new Error("Registration failed: No user returned from Supabase.");

    this.currentAuthUser = this.mapSupabaseUser(data.user);
    return this.currentAuthUser;
  }

  async signInWithOAuth(providerId: "google" | "github" | "microsoft"): Promise<AuthUser> {
    if (!this.supabaseClient) {
      throw new Error("Supabase Client is not initialized.");
    }

    const { error } = await this.supabaseClient.auth.signInWithOAuth({
      provider: providerId,
    });

    if (error) throw new Error(error.message);
    
    // Supabase redirects the page for OAuth; user mapping will occur on redirect callback session recovery
    throw new Error("OAuth redirect initiated.");
  }

  async signOut(): Promise<void> {
    if (!this.supabaseClient) return;
    const { error } = await this.supabaseClient.auth.signOut();
    if (error) throw new Error(error.message);
    this.currentAuthUser = null;
  }

  onAuthStateChanged(callback: (user: AuthUser | null) => void): () => void {
    if (!this.supabaseClient) {
      callback(null);
      return () => {};
    }

    const { data: { subscription } } = this.supabaseClient.auth.onAuthStateChange(
      (_event: string, session: any) => {
        if (session?.user) {
          this.currentAuthUser = this.mapSupabaseUser(session.user);
          callback(this.currentAuthUser);
        } else {
          this.currentAuthUser = null;
          callback(null);
        }
      }
    );

    return () => {
      subscription?.unsubscribe();
    };
  }

  getCurrentUser(): AuthUser | null {
    return this.currentAuthUser;
  }

  async getIdToken(): Promise<string | null> {
    if (!this.supabaseClient) return null;
    const { data: { session } } = await this.supabaseClient.auth.getSession();
    return session?.access_token || null;
  }
}
