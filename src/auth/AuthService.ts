import { IAuthProvider, AuthProviderType, AuthUser, AuthConfig } from "./types";
import { LocalAuthProvider } from "./providers/LocalAuthProvider";
import { FirebaseAuthProvider } from "./providers/FirebaseAuthProvider";
import { SupabaseAuthProvider } from "./providers/SupabaseAuthProvider";
import { ClerkAuthProvider } from "./providers/ClerkAuthProvider";
import { Auth0AuthProvider } from "./providers/Auth0AuthProvider";
import firebaseConfig from "../../firebase-applet-config.json";

class AuthService implements IAuthProvider {
  readonly name: AuthProviderType;
  private providerInstance: IAuthProvider;
  private isInitialized = false;

  constructor() {
    // 1. Detect active provider from environment variable, defaulting to firebase if config is present
    const viteEnv = (import.meta as any).env || {};
    const envProvider = viteEnv.VITE_AUTH_PROVIDER as AuthProviderType;

    const hasFirebaseJson = firebaseConfig && firebaseConfig.projectId && firebaseConfig.apiKey;
    const defaultProvider = hasFirebaseJson ? "firebase" : "local";

    this.name = this.isValidProvider(envProvider) ? envProvider : defaultProvider;

    // 2. Load configurations dynamically if provided
    const config = this.loadEnvironmentConfig();

    // 3. Initialize the corresponding adapter
    this.providerInstance = this.createProvider(this.name, config);
  }

  private isValidProvider(provider: string): provider is AuthProviderType {
    return ["local", "firebase", "supabase", "clerk", "auth0"].includes(provider);
  }

  private createProvider(type: AuthProviderType, config: AuthConfig): IAuthProvider {
    switch (type) {
      case "firebase":
        return new FirebaseAuthProvider();
      case "supabase":
        return new SupabaseAuthProvider(config.supabaseConfig);
      case "clerk":
        return new ClerkAuthProvider(config.clerkConfig);
      case "auth0":
        return new Auth0AuthProvider(config.auth0Config);
      case "local":
      default:
        return new LocalAuthProvider();
    }
  }

  private loadEnvironmentConfig(): AuthConfig {
    const viteEnv = (import.meta as any).env || {};
    // Collect credentials safely from system/Vite environments, merging with firebase-applet-config.json
    const mergedFirebase = {
      apiKey: firebaseConfig?.apiKey || viteEnv.VITE_FIREBASE_API_KEY || "",
      authDomain: firebaseConfig?.authDomain || viteEnv.VITE_FIREBASE_AUTH_DOMAIN || "",
      projectId: firebaseConfig?.projectId || viteEnv.VITE_FIREBASE_PROJECT_ID || "",
      storageBucket: firebaseConfig?.storageBucket || viteEnv.VITE_FIREBASE_STORAGE_BUCKET || "",
      messagingSenderId: firebaseConfig?.messagingSenderId || viteEnv.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
      appId: firebaseConfig?.appId || viteEnv.VITE_FIREBASE_APP_ID || "",
    };

    return {
      provider: this.name,
      firebaseConfig: mergedFirebase,
      supabaseConfig: {
        url: viteEnv.VITE_SUPABASE_URL || "",
        anonKey: viteEnv.VITE_SUPABASE_ANON_KEY || "",
      },
      clerkConfig: {
        publishableKey: viteEnv.VITE_CLERK_PUBLISHABLE_KEY || "",
      },
      auth0Config: {
        domain: viteEnv.VITE_AUTH0_DOMAIN || "",
        clientId: viteEnv.VITE_AUTH0_CLIENT_ID || "",
        audience: viteEnv.VITE_AUTH0_AUDIENCE || "",
      },
    };
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) return;
    await this.providerInstance.initialize();
    this.isInitialized = true;
    console.log(`[AuthService] Successfully initialized active adapter: "${this.name}"`);
  }

  async signInWithEmail(email: string, password: string): Promise<AuthUser> {
    this.ensureInitialized();
    return this.providerInstance.signInWithEmail(email, password);
  }

  async signUpWithEmail(email: string, password: string, displayName?: string): Promise<AuthUser> {
    this.ensureInitialized();
    return this.providerInstance.signUpWithEmail(email, password, displayName);
  }

  async signInWithOAuth(providerId: "google" | "github" | "microsoft"): Promise<AuthUser> {
    this.ensureInitialized();
    return this.providerInstance.signInWithOAuth(providerId);
  }

  async signOut(): Promise<void> {
    this.ensureInitialized();
    await this.providerInstance.signOut();
  }

  onAuthStateChanged(callback: (user: AuthUser | null) => void): () => void {
    // If auth state subscriber is mounted before initialization completes,
    // we listen to the delegate and bubble up states automatically.
    return this.providerInstance.onAuthStateChanged(callback);
  }

  getCurrentUser(): AuthUser | null {
    return this.providerInstance.getCurrentUser();
  }

  async getIdToken(): Promise<string | null> {
    this.ensureInitialized();
    return this.providerInstance.getIdToken();
  }

  /**
   * Explicitly allows hot-swapping active providers during testing or runtime sandbox config
   */
  public switchProvider(type: AuthProviderType, customConfig?: any): void {
    const config = customConfig || this.loadEnvironmentConfig();
    this.providerInstance = this.createProvider(type, config);
    this.isInitialized = false;
    console.log(`[AuthService] Dynamically switched provider to: "${type}"`);
  }

  private ensureInitialized() {
    if (!this.isInitialized) {
      console.warn("[AuthService] Service invoked before initialize() complete. Operating in lazy-init mode.");
    }
  }
}

// Export a single production instance
export const authService = new AuthService();
