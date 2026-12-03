"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { useLogin, useRegister } from "@/app/api/hooks";
import {
  AUTH_EXPIRED_EVENT,
  AUTH_REFRESHED_EVENT,
  clearStoredAuth,
  isTokenExpiring,
  readStoredAuth,
  refreshAccessToken,
  writeStoredAuth,
  type AuthTokens,
  type StoredAuth,
} from "./tokens";

export type Role = "CUSTOMER" | "ADMIN";
export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export interface AuthUserProfile {
  id: string;
  email: string;
  full_name: string | null;
  role: Role;
  is_active: boolean;
  is_superuser: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthUser extends AuthUserProfile, AuthTokens {}

interface AuthContextValue {
  user: AuthUser | null;
  status: AuthStatus;
  login: (email: string, password: string) => Promise<boolean>;
  register: (
    email: string,
    password: string,
    fullName?: string | null
  ) => Promise<boolean>;
  logout: () => void;
  reloadUser: () => void;
}

interface AuthProviderProps {
  children: ReactNode;
}

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
).replace(/\/+$/, "");

const ME_URL = `${API_BASE_URL}/api/v1/auth/me`;

const DEFAULT_TOKEN_TYPE = "bearer";

// --------------------------------------------------
// Local storage helpers
// --------------------------------------------------

function loadUser(): AuthUser | null {
  const stored = readStoredAuth();

  if (!stored?.access_token) {
    return null;
  }

  return {
    ...(stored as unknown as AuthUserProfile),
    access_token: stored.access_token,
    // Older sessions predate refresh tokens; keep them loadable, they simply
    // cannot be refreshed once the access token expires.
    refresh_token:
      typeof stored.refresh_token === "string" ? stored.refresh_token : "",
    token_type:
      typeof stored.token_type === "string"
        ? stored.token_type
        : DEFAULT_TOKEN_TYPE,
  };
}

function saveUser(user: AuthUser | null) {
  writeStoredAuth(user as StoredAuth | null);
}

function tokensFromStoredAuth(fallback: AuthTokens): AuthTokens {
  const stored = readStoredAuth();

  return {
    access_token: stored?.access_token ?? fallback.access_token,
    refresh_token: stored?.refresh_token ?? fallback.refresh_token,
    token_type: stored?.token_type ?? fallback.token_type,
  };
}

function toSessionUser(
  profile: AuthUserProfile,
  tokens: AuthTokens
): AuthUser {
  return {
    ...profile,
    ...tokens,
  };
}

// --------------------------------------------------
// Backend /auth/me request
// --------------------------------------------------

async function fetchCurrentUser(accessToken: string): Promise<AuthUserProfile> {
  const response = await fetch(ME_URL, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch current user: ${response.status} ${response.statusText}`
    );
  }

  const data = (await response.json()) as AuthUserProfile;

  return data;
}

/**
 * Fetch the profile with a valid access token, refreshing first when the
 * stored token has expired.
 */
async function fetchProfileWithFreshToken(
  tokens: AuthTokens
): Promise<{ profile: AuthUserProfile; tokens: AuthTokens }> {
  let accessToken = tokens.access_token;

  if (isTokenExpiring(accessToken)) {
    const refreshed = await refreshAccessToken();

    if (!refreshed) {
      throw new Error("Session expired. Please log in again.");
    }

    accessToken = refreshed;
  }

  const profile = await fetchCurrentUser(accessToken);

  return {
    profile,
    tokens: tokensFromStoredAuth({ ...tokens, access_token: accessToken }),
  };
}

// --------------------------------------------------
// Auth context
// --------------------------------------------------

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const context = useContext<AuthContextValue | null>(AuthContext);

  if (!context) {
    return {
      user: null,
      status: "unauthenticated" as AuthStatus,
      login: () => Promise.resolve(false),
      register: () => Promise.resolve(false),
      logout: () => {},
      reloadUser: () => {},
    };
  }

  return context;
}

// --------------------------------------------------
// Auth provider
// --------------------------------------------------

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  const { login } = useLogin();
  const { register } = useRegister();

  // Keeps the latest session available to event listeners without
  // re-subscribing on every token change.
  const userRef = useRef<AuthUser | null>(null);

  const applyUser = useCallback((nextUser: AuthUser | null) => {
    userRef.current = nextUser;
    setUser(nextUser);
    saveUser(nextUser);
  }, []);

  // ------------------------------------------------
  // Restore session on application startup
  // ------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      const stored = loadUser();

      if (!stored) {
        if (!cancelled) setStatus("unauthenticated");
        return;
      }

      try {
        const { profile, tokens } = await fetchProfileWithFreshToken({
          access_token: stored.access_token,
          refresh_token: stored.refresh_token,
          token_type: stored.token_type,
        });

        if (cancelled) return;

        applyUser(toSessionUser(profile, tokens));
        setStatus("authenticated");
      } catch (error) {
        if (cancelled) return;

        console.error("Session restoration failed:", error);

        applyUser(null);
        setStatus("unauthenticated");
      }
    }

    restoreSession();

    return () => {
      cancelled = true;
    };
  }, [applyUser]);

  // ------------------------------------------------
  // React to refreshes / expiry happening outside React
  // (the API client refreshes tokens before sending requests)
  // ------------------------------------------------

  useEffect(() => {
    const handleRefreshed = (event: Event) => {
      const tokens = (event as CustomEvent<AuthTokens>).detail;

      if (!tokens || !userRef.current) return;

      applyUser({
        ...userRef.current,
        ...tokens,
      });
    };

    const handleExpired = () => {
      applyUser(null);
      setStatus("unauthenticated");
    };

    window.addEventListener(AUTH_REFRESHED_EVENT, handleRefreshed);
    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);

    return () => {
      window.removeEventListener(AUTH_REFRESHED_EVENT, handleRefreshed);
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    };
  }, [applyUser]);

  // ------------------------------------------------
  // Login
  // ------------------------------------------------

  const loginHandler = async (
    email: string,
    password: string
  ): Promise<boolean> => {
    try {
      // Authenticate with backend
      const tokenResult = await login(email, password);

      if (!tokenResult.success || !tokenResult.data?.access_token) {
        return false;
      }

      const tokens: AuthTokens = {
        access_token: tokenResult.data.access_token,
        refresh_token: tokenResult.data.refresh_token ?? "",
        token_type: tokenResult.data.token_type ?? DEFAULT_TOKEN_TYPE,
      };

      // Fetch user profile directly from FastAPI
      const profile = await fetchCurrentUser(tokens.access_token);

      applyUser(toSessionUser(profile, tokens));
      setStatus("authenticated");

      return true;
    } catch (error) {
      console.error("Login failed:", error);

      applyUser(null);
      setStatus("unauthenticated");

      return false;
    }
  };

  // ------------------------------------------------
  // Registration
  // ------------------------------------------------

  const registerHandler = async (
    email: string,
    password: string,
    fullName?: string | null
  ): Promise<boolean> => {
    try {
      // Register customer with backend
      const registerResult = await register(email, password, fullName);

      if (!registerResult.success || !registerResult.data) {
        return false;
      }

      // Registration does not return tokens, so log in immediately after.
      const tokenResult = await login(email, password);

      if (!tokenResult.success || !tokenResult.data?.access_token) {
        return false;
      }

      const tokens: AuthTokens = {
        access_token: tokenResult.data.access_token,
        refresh_token: tokenResult.data.refresh_token ?? "",
        token_type: tokenResult.data.token_type ?? DEFAULT_TOKEN_TYPE,
      };

      // Fetch user profile directly from FastAPI
      const profile = await fetchCurrentUser(tokens.access_token);

      applyUser(toSessionUser(profile, tokens));
      setStatus("authenticated");

      return true;
    } catch (error) {
      console.error("Registration failed:", error);

      applyUser(null);
      setStatus("unauthenticated");

      return false;
    }
  };

  // ------------------------------------------------
  // Logout
  // ------------------------------------------------

  const logout = () => {
    applyUser(null);
    clearStoredAuth();
    setStatus("unauthenticated");
  };

  // ------------------------------------------------
  // Reload current user profile
  // ------------------------------------------------

  const reloadUser = () => {
    const stored = loadUser();

    if (!stored) {
      applyUser(null);
      setStatus("unauthenticated");
      return;
    }

    setStatus("loading");

    fetchProfileWithFreshToken({
      access_token: stored.access_token,
      refresh_token: stored.refresh_token,
      token_type: stored.token_type,
    })
      .then(({ profile, tokens }) => {
        applyUser(toSessionUser(profile, tokens));
        setStatus("authenticated");
      })
      .catch((error) => {
        console.error("Failed to reload user:", error);

        applyUser(null);
        setStatus("unauthenticated");
      });
  };

  // ------------------------------------------------
  // Provider
  // ------------------------------------------------

  return (
    <AuthContext.Provider
      value={{
        user,
        status,
        login: loginHandler,
        register: registerHandler,
        logout,
        reloadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
