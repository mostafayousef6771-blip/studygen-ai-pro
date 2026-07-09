import { IAuthProvider, AuthUser, AuthProviderType } from "../types";

export class Auth0AuthProvider implements IAuthProvider {
  readonly name: AuthProviderType = "auth0";
  private auth0Client: any = null;
  private currentAuthUser: AuthUser | null = null;

  constructor(private config: any) {}

  async initialize(): Promise<void> {
    if (!this.config?.domain || !this.config?.clientId) {
      throw new Error("Auth0 domain or clientId is missing in AuthConfig.");
    }

    try {
      // Dynamic import of Auth0 single page app (SPA) SDK client
      const pkg = "@auth0/auth0-spa-js";
      const auth0Spa = await import(/* @vite-ignore */ pkg);
      this.auth0Client = await auth0Spa.createAuth0Client({
        domain: this.config.domain,
        clientId: this.config.clientId,
        authorizationParams: {
          audience: this.config.audience,
          redirect_uri: window.location.origin
        },
        cacheLocation: "localstorage",
        useRefreshTokens: true
      });

      const isAuthenticated = await this.auth0Client.isAuthenticated();
      if (isAuthenticated) {
        const user = await this.auth0Client.getUser();
        if (user) {
          this.currentAuthUser = this.mapAuth0User(user);
        }
      }
    } catch (err) {
      console.warn("Auth0 SPA SDK is not installed. To activate Auth0 Auth, run: npm install @auth0/auth0-spa-js");
    }
  }

  private mapAuth0User(auth0User: any): AuthUser {
    return {
      uid: auth0User.sub || "",
      email: auth0User.email || null,
      emailVerified: !!auth0User.email_verified,
      displayName: auth0User.name || auth0User.nickname || null,
      photoURL: auth0User.picture || null,
      providerId: "auth0",
      rawUser: auth0User,
    };
  }

  async signInWithEmail(email: string, password: string): Promise<AuthUser> {
    if (!this.auth0Client) {
      throw new Error("Auth0 Client is not initialized.");
    }

    // Auth0 standard SPA usually delegates to dynamic login page or Auth0 database login connection
    try {
      await this.auth0Client.loginWithRedirect({
        authorizationParams: {
          login_hint: email,
          connection: "Username-Password-Authentication"
        }
      });
      throw new Error("Auth0 redirect initiated.");
    } catch (error: any) {
      throw new Error(error?.message || "Failed to initiate Auth0 login.");
    }
  }

  async signUpWithEmail(email: string, password: string, displayName?: string): Promise<AuthUser> {
    if (!this.auth0Client) {
      throw new Error("Auth0 Client is not initialized.");
    }

    try {
      await this.auth0Client.loginWithRedirect({
        authorizationParams: {
          screen_hint: "signup",
          login_hint: email
        }
      });
      throw new Error("Auth0 registration redirect initiated.");
    } catch (error: any) {
      throw new Error(error?.message || "Failed to initiate Auth0 signup.");
    }
  }

  async signInWithOAuth(providerId: "google" | "github" | "microsoft"): Promise<AuthUser> {
    if (!this.auth0Client) {
      throw new Error("Auth0 Client is not initialized.");
    }

    const auth0ConnectionMap: Record<string, string> = {
      google: "google-oauth2",
      github: "github",
      microsoft: "windowslive"
    };

    try {
      await this.auth0Client.loginWithRedirect({
        authorizationParams: {
          connection: auth0ConnectionMap[providerId] || "google-oauth2"
        }
      });
      throw new Error("Auth0 OAuth redirect initiated.");
    } catch (error: any) {
      throw new Error(error?.message || "OAuth redirect failed.");
    }
  }

  async signOut(): Promise<void> {
    if (!this.auth0Client) return;
    await this.auth0Client.logout({
      logoutParams: {
        returnTo: window.location.origin
      }
    });
    this.currentAuthUser = null;
  }

  onAuthStateChanged(callback: (user: AuthUser | null) => void): () => void {
    // Auth0 SPA is event/redirect-driven. We execute on initial load.
    callback(this.currentAuthUser);
    
    // Return empty unsubscribe
    return () => {};
  }

  getCurrentUser(): AuthUser | null {
    return this.currentAuthUser;
  }

  async getIdToken(): Promise<string | null> {
    if (!this.auth0Client) return null;
    try {
      const claims = await this.auth0Client.getIdTokenClaims();
      return claims?.__raw || null;
    } catch {
      return null;
    }
  }
}
