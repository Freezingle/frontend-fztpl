
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { useLogin, useRegister } from "@/app/api/hooks";

export type Role = "CUSTOMER" | "ADMIN";
export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export interface AuthUser {
  id: string;
  email: string;
  full_name: string | null;
  role: Role;
  is_active: boolean;
  is_superuser: boolean;
  created_at: string;
  updated_at: string;
  access_token: string;
}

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

const STORAGE_KEY = "frotnnedn_user";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"
).replace(/\/+$/, "");

const ME_URL = `${API_BASE_URL}/api/v1/auth/me`;

// --------------------------------------------------
// Local storage helpers
// --------------------------------------------------

function loadUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) return null;

    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

function saveUser(user: AuthUser | null) {
  if (user) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

// --------------------------------------------------
// Backend /auth/me request
// --------------------------------------------------

async function fetchCurrentUser(accessToken: string): Promise<AuthUser> {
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

  const data = await response.json();

  return {
    ...data,
    access_token: accessToken,
  } as AuthUser;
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

  // ------------------------------------------------
  // Restore session on application startup
  // ------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      const stored = loadUser();

      if (!stored?.access_token) {
        setStatus("unauthenticated");
        return;
      }

      try {
        const currentUser = await fetchCurrentUser(stored.access_token);

        if (cancelled) return;

        setUser(currentUser);
        saveUser(currentUser);
        setStatus("authenticated");
      } catch (error) {
        if (cancelled) return;

        console.error("Session restoration failed:", error);

        setUser(null);
        saveUser(null);
        setStatus("unauthenticated");
      }
    }

    restoreSession();

    return () => {
      cancelled = true;
    };
  }, []);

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

      const accessToken = tokenResult.data.access_token;

      // Fetch user profile directly from FastAPI
      const currentUser = await fetchCurrentUser(accessToken);

      setUser(currentUser);
      saveUser(currentUser);
      setStatus("authenticated");

      return true;
    } catch (error) {
      console.error("Login failed:", error);

      setUser(null);
      saveUser(null);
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

      // Registration does not return an access token.
      // Login immediately after registration.
      const tokenResult = await login(email, password);

      if (!tokenResult.success || !tokenResult.data?.access_token) {
        return false;
      }

      const accessToken = tokenResult.data.access_token;

      // Fetch user profile directly from FastAPI
      const currentUser = await fetchCurrentUser(accessToken);

      setUser(currentUser);
      saveUser(currentUser);
      setStatus("authenticated");

      return true;
    } catch (error) {
      console.error("Registration failed:", error);

      setUser(null);
      saveUser(null);
      setStatus("unauthenticated");

      return false;
    }
  };

  // ------------------------------------------------
  // Logout
  // ------------------------------------------------

  const logout = () => {
    setUser(null);
    saveUser(null);
    setStatus("unauthenticated");
  };

  // ------------------------------------------------
  // Reload current user profile
  // ------------------------------------------------

  const reloadUser = () => {
    const stored = loadUser();

    if (!stored?.access_token) {
      setUser(null);
      setStatus("unauthenticated");
      return;
    }

    setStatus("loading");

    fetchCurrentUser(stored.access_token)
      .then((currentUser) => {
        setUser(currentUser);
        saveUser(currentUser);
        setStatus("authenticated");
      })
      .catch((error) => {
        console.error("Failed to reload user:", error);

        setUser(null);
        saveUser(null);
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
