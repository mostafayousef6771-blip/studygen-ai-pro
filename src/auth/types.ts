export interface AuthUser {
  uid: string;
  email: string | null;
  emailVerified: boolean;
  displayName: string | null;
  photoURL: string | null;
  providerId: string;
  createdAt?: string;
  lastLoginAt?: string;
  rawUser?: any; // Original provider user object (e.g., Firebase User, Supabase User)
}

export interface AuthSession {
  accessToken: string | null;
  refreshToken?: string | null;
  expiresAt?: number | null;
}

export type AuthState = "loading" | "authenticated" | "unauthenticated" | "error";

export type AuthProviderType = "local" | "firebase" | "supabase" | "clerk" | "auth0";

export interface IAuthProvider {
  readonly name: AuthProviderType;
  
  /**
   * Performs any initial client bootstrapping, listening to existing session, etc.
   */
  initialize(): Promise<void>;

  /**
   * Signs in the user with an email and password.
   */
  signInWithEmail(email: string, password: string): Promise<AuthUser>;

  /**
   * Registers a new user with an email, password, and optional display name.
   */
  signUpWithEmail(email: string, password: string, displayName?: string): Promise<AuthUser>;

  /**
   * Signs in the user using a third-party OAuth provider.
   */
  signInWithOAuth(providerId: "google" | "github" | "microsoft"): Promise<AuthUser>;

  /**
   * Ends the current user session.
   */
  signOut(): Promise<void>;

  /**
   * Subscribes to authentication state changes. Returns an unsubscribe function.
   */
  onAuthStateChanged(callback: (user: AuthUser | null) => void): () => void;

  /**
   * Gets the currently authenticated user, or null if unauthenticated.
   */
  getCurrentUser(): AuthUser | null;

  /**
   * Retrieves a cryptographic JWT/ID Token for the current session.
   */
  getIdToken(): Promise<string | null>;
}

export interface AuthConfig {
  provider: AuthProviderType;
  firebaseConfig?: {
    apiKey: string;
    authDomain: string;
    projectId: string;
    storageBucket: string;
    messagingSenderId: string;
    appId: string;
  };
  supabaseConfig?: {
    url: string;
    anonKey: string;
  };
  clerkConfig?: {
    publishableKey: string;
  };
  auth0Config?: {
    domain: string;
    clientId: string;
    audience?: string;
  };
}
