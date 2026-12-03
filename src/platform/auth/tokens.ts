/**
 * Access/refresh token storage + automatic access-token refresh.
 *
 * Tokens and the cached user profile live together under a single
 * localStorage key (`frotnnedn_user`) so existing sessions keep working.
 *
 * The refresh call intentionally uses plain `fetch` instead of `apiClient`.
 * If it went through the API client middleware, a refresh triggered while a
 * request is in flight could recurse into another refresh.
 */

import { API_BASE_URL } from "@/platform/api/config";

export const AUTH_EXPIRED_EVENT = "auth:expired";
export const AUTH_REFRESHED_EVENT = "auth:refreshed";

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export type StoredAuth = Partial<AuthTokens> & Record<string, unknown>;

const STORAGE_KEY = "frotnnedn_user";

const REFRESH_URL = `${API_BASE_URL}/api/v1/auth/refresh`;

// Refresh slightly before the token actually expires so a request that
// takes a few seconds to reach the backend is not rejected.
const EXPIRY_SKEW_SECONDS = 30;

// --------------------------------------------------
// Storage helpers
// --------------------------------------------------

export function readStoredAuth(): StoredAuth | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return null;
    }

    return JSON.parse(raw) as StoredAuth;
  } catch {
    return null;
  }
}

export function writeStoredAuth(auth: StoredAuth | null) {
  if (typeof window === "undefined") {
    return;
  }

  if (auth) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export function clearStoredAuth() {
  writeStoredAuth(null);
}

/**
 * Merge newly issued tokens into the stored session, keeping the cached
 * user profile intact.
 */
export function saveTokens(tokens: Partial<AuthTokens>) {
  const stored = readStoredAuth() ?? {};

  writeStoredAuth({
    ...stored,
    ...tokens,
  });
}

export function getAccessToken(): string | null {
  const token = readStoredAuth()?.access_token;

  return typeof token === "string" && token ? token : null;
}

export function getRefreshToken(): string | null {
  const token = readStoredAuth()?.refresh_token;

  return typeof token === "string" && token ? token : null;
}

// --------------------------------------------------
// JWT expiry
// --------------------------------------------------

/**
 * Read the `exp` claim (seconds since epoch) from a JWT. Returns null when
 * the token is not a decodable JWT, in which case we fall back to letting
 * the backend decide.
 */
export function getTokenExpiry(token: string): number | null {
  try {
    const [, payload] = token.split(".");

    if (!payload) {
      return null;
    }

    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    const decoded = JSON.parse(atob(padded)) as { exp?: unknown };

    return typeof decoded.exp === "number" ? decoded.exp : null;
  } catch {
    return null;
  }
}

export function isTokenExpiring(
  token: string,
  skewSeconds = EXPIRY_SKEW_SECONDS
): boolean {
  const expiry = getTokenExpiry(token);

  if (expiry === null) {
    return false;
  }

  return expiry - Date.now() / 1000 <= skewSeconds;
}

// --------------------------------------------------
// Refresh
// --------------------------------------------------

function expireSession() {
  clearStoredAuth();

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
  }
}

let refreshPromise: Promise<string | null> | null = null;

/**
 * Exchange the stored refresh token for a new token pair.
 *
 * Concurrent callers share one in-flight request, so a burst of API calls
 * after expiry performs a single refresh. Resolves with the new access token,
 * or null when no refresh could be performed.
 */
export function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = performRefresh().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

async function performRefresh(): Promise<string | null> {
  const refreshToken = getRefreshToken();

  if (!refreshToken) {
    return null;
  }

  try {
    const response = await fetch(REFRESH_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: "no-store",
    });

    if (!response.ok) {
      // 400/401/403 mean the refresh token itself is no longer valid.
      // Other statuses (e.g. 5xx) are treated as transient: keep the session
      // so a later request can try again.
      if (
        response.status === 400 ||
        response.status === 401 ||
        response.status === 403
      ) {
        expireSession();
      }

      return null;
    }

    const data = (await response.json()) as Partial<AuthTokens>;

    if (!data.access_token) {
      expireSession();
      return null;
    }

    const tokens: AuthTokens = {
      access_token: data.access_token,
      // Some backends rotate the refresh token and some do not; keep the
      // existing one when the response omits a new value.
      refresh_token: data.refresh_token ?? refreshToken,
      token_type: data.token_type ?? "bearer",
    };

    saveTokens(tokens);

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent<AuthTokens>(AUTH_REFRESHED_EVENT, { detail: tokens })
      );
    }

    return tokens.access_token;
  } catch {
    // Network failure: do not destroy the session, let the caller continue
    // with the current token.
    return null;
  }
}
