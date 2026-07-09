import { IAuthProvider, AuthUser, AuthProviderType } from "../types";

export class LocalAuthProvider implements IAuthProvider {
  readonly name: AuthProviderType = "local";
  private currentUser: AuthUser | null = null;
  private listeners: ((user: AuthUser | null) => void)[] = [];
  
  private STORAGE_KEY_USERS = "studygen_local_users_db";
  private STORAGE_KEY_SESSION = "studygen_local_session";

  constructor() {
    // Check if a session already exists on instantiating
    this.restoreSession();
  }

  async initialize(): Promise<void> {
    // Simulate real initialization latency
    await new Promise((resolve) => setTimeout(resolve, 200));
    this.restoreSession();
    this.notifyListeners();
  }

  private restoreSession() {
    try {
      const sessionData = localStorage.getItem(this.STORAGE_KEY_SESSION);
      if (sessionData) {
        this.currentUser = JSON.parse(sessionData);
      }
    } catch (e) {
      console.error("Failed to restore local session", e);
    }
  }

  private notifyListeners() {
    this.listeners.forEach((cb) => cb(this.currentUser));
  }

  private getUsers(): Record<string, any> {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY_USERS);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  }

  async signInWithEmail(email: string, password: string): Promise<AuthUser> {
    // 250ms of real operational network delay Simulation
    await new Promise((resolve) => setTimeout(resolve, 250));
    
    const users = this.getUsers();
    const normalizedEmail = email.trim().toLowerCase();
    
    if (!users[normalizedEmail]) {
      throw new Error("No user registered with this email address.");
    }

    const userData = users[normalizedEmail];
    
    // Check password
    if (userData.password !== password) {
      throw new Error("Invalid password provided.");
    }

    const authUser: AuthUser = {
      uid: userData.uid,
      email: userData.email,
      emailVerified: userData.emailVerified,
      displayName: userData.displayName,
      photoURL: userData.photoURL,
      providerId: "local",
      lastLoginAt: new Date().toISOString(),
    };

    this.currentUser = authUser;
    localStorage.setItem(this.STORAGE_KEY_SESSION, JSON.stringify(authUser));
    this.notifyListeners();
    return authUser;
  }

  async signUpWithEmail(email: string, password: string, displayName?: string): Promise<AuthUser> {
    await new Promise((resolve) => setTimeout(resolve, 300));

    const users = this.getUsers();
    const normalizedEmail = email.trim().toLowerCase();

    if (users[normalizedEmail]) {
      throw new Error("An account already exists with this email address.");
    }

    if (password.length < 6) {
      throw new Error("Password must be at least 6 characters long.");
    }

    const newUid = "local_" + Math.random().toString(36).substring(2, 15);
    const authUser: AuthUser = {
      uid: newUid,
      email: normalizedEmail,
      emailVerified: true, // Auto-verify local signups
      displayName: displayName || email.split("@")[0],
      photoURL: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(displayName || email)}`,
      providerId: "local",
      createdAt: new Date().toISOString(),
    };

    // Persist user database item
    users[normalizedEmail] = {
      ...authUser,
      password, // In a real cloud backend, this is hashed.
    };

    localStorage.setItem(this.STORAGE_KEY_USERS, JSON.stringify(users));
    
    // Automatically log in on registration
    this.currentUser = authUser;
    localStorage.setItem(this.STORAGE_KEY_SESSION, JSON.stringify(authUser));
    this.notifyListeners();

    return authUser;
  }

  async signInWithOAuth(providerId: "google" | "github" | "microsoft"): Promise<AuthUser> {
    await new Promise((resolve) => setTimeout(resolve, 400));
    
    const randomId = "oauth_" + Math.random().toString(36).substring(2, 15);
    const authUser: AuthUser = {
      uid: randomId,
      email: `user.${providerId}@studygen.local`,
      emailVerified: true,
      displayName: `${providerId.charAt(0).toUpperCase() + providerId.slice(1)} User`,
      photoURL: `https://api.dicebear.com/7.x/identicon/svg?seed=${randomId}`,
      providerId: providerId,
      createdAt: new Date().toISOString(),
    };

    this.currentUser = authUser;
    localStorage.setItem(this.STORAGE_KEY_SESSION, JSON.stringify(authUser));
    this.notifyListeners();

    return authUser;
  }

  async signOut(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 150));
    this.currentUser = null;
    localStorage.removeItem(this.STORAGE_KEY_SESSION);
    this.notifyListeners();
  }

  onAuthStateChanged(callback: (user: AuthUser | null) => void): () => void {
    this.listeners.push(callback);
    // Call immediately with the current user state
    callback(this.currentUser);
    
    return () => {
      this.listeners = this.listeners.filter((cb) => cb !== callback);
    };
  }

  getCurrentUser(): AuthUser | null {
    return this.currentUser;
  }

  async getIdToken(): Promise<string | null> {
    if (!this.currentUser) return null;
    // Return a self-contained dummy JWT representing our local session
    return `local-jwt-token.${btoa(JSON.stringify(this.currentUser))}.signature`;
  }
}
