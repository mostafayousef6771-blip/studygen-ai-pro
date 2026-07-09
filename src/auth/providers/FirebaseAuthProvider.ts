import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider, 
  GithubAuthProvider, 
  OAuthProvider, 
  signOut as firebaseSignOut, 
  onAuthStateChanged, 
  User as FirebaseUser,
  updateProfile
} from "firebase/auth";
import { auth } from "../../services/firebase";
import { IAuthProvider, AuthUser, AuthProviderType } from "../types";

export class FirebaseAuthProvider implements IAuthProvider {
  readonly name: AuthProviderType = "firebase";
  private currentAuthUser: AuthUser | null = null;

  constructor() {}

  async initialize(): Promise<void> {
    // Already initialized in central services/firebase.ts
    const user = auth.currentUser;
    if (user) {
      this.currentAuthUser = this.mapFirebaseUser(user);
    }
  }

  private mapFirebaseUser(user: FirebaseUser): AuthUser {
    return {
      uid: user.uid,
      email: user.email,
      emailVerified: user.emailVerified,
      displayName: user.displayName,
      photoURL: user.photoURL,
      providerId: user.providerId || "firebase",
      createdAt: user.metadata.creationTime,
      lastLoginAt: user.metadata.lastSignInTime,
      rawUser: user,
    };
  }

  async signInWithEmail(email: string, password: string): Promise<AuthUser> {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      this.currentAuthUser = this.mapFirebaseUser(userCredential.user);
      return this.currentAuthUser;
    } catch (error: any) {
      throw new Error(error?.message || "Failed to sign in with email via Firebase.");
    }
  }

  async signUpWithEmail(email: string, password: string, displayName?: string): Promise<AuthUser> {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update profile with display name if provided
      if (displayName) {
        await updateProfile(userCredential.user, {
          displayName,
          photoURL: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(displayName)}`
        });
      }

      this.currentAuthUser = this.mapFirebaseUser(userCredential.user);
      return this.currentAuthUser;
    } catch (error: any) {
      throw new Error(error?.message || "Failed to register account via Firebase.");
    }
  }

  async signInWithOAuth(providerId: "google" | "github" | "microsoft"): Promise<AuthUser> {
    try {
      let provider;
      if (providerId === "google") {
        provider = new GoogleAuthProvider();
      } else if (providerId === "github") {
        provider = new GithubAuthProvider();
      } else {
        provider = new OAuthProvider("microsoft.com");
      }

      const userCredential = await signInWithPopup(auth, provider);
      this.currentAuthUser = this.mapFirebaseUser(userCredential.user);
      return this.currentAuthUser;
    } catch (error: any) {
      throw new Error(error?.message || `Failed to authenticate via Firebase ${providerId} OAuth.`);
    }
  }

  async signOut(): Promise<void> {
    await firebaseSignOut(auth);
    this.currentAuthUser = null;
  }

  onAuthStateChanged(callback: (user: AuthUser | null) => void): () => void {
    return onAuthStateChanged(auth, (user) => {
      if (user) {
        this.currentAuthUser = this.mapFirebaseUser(user);
        callback(this.currentAuthUser);
      } else {
        this.currentAuthUser = null;
        callback(null);
      }
    });
  }

  getCurrentUser(): AuthUser | null {
    if (auth.currentUser) {
      this.currentAuthUser = this.mapFirebaseUser(auth.currentUser);
    }
    return this.currentAuthUser;
  }

  async getIdToken(): Promise<string | null> {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  }
}
