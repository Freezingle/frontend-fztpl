/**
 * Central API client built on openapi-fetch.
 *
 * The backend exposes an OpenAPI spec at http://localhost:8000/openapi.json and
 * all documented endpoints live under /api/v1. Every request path below is
 * relative to that base, so a call to the `list_services` path returns
 * http://localhost:8000/api/v1/services.
 */

import createClient from "openapi-fetch";
import type { paths } from "./types";

// The API backend is an internal server URL, NOT a public route, so it must
// never be switched to a browser-visible origin via an env var. Hardcode it
// here so every request (login, /auth/me, services, bookings, ...) goes to
// http://localhost:8000 regardless of what port the Next.js dev server runs on.
const API_BASE_URL = "http://localhost:8000";

export const apiClient = createClient<paths>({
  baseUrl: API_BASE_URL.replace(/\/$/, ""),
});

// Attach the Authorization header on every request that does not already
// carry one. Client-level middleware runs before every request (GET, POST,
// PUT, PATCH, DELETE), so this covers listing services, creating a service or
// booking, logging in, registering, and fetching the current user.
//
// We write the token into the *request options* (`params.header`), which is
// merged into the outgoing request by openapi-fetch. We do NOT mutate the
// Request's own `headers` object, because undici refuses to forward the
// `Authorization` header once it is written onto a Request and drops it.
//
// Requests that already carry an Authorization header are left untouched so
// we never overwrite the access token the backend just issued (e.g. the
// login flow posts credentials and expects a fresh token back).
apiClient.use({
  onRequest: ({ params }) => {
    const incoming = (params.header || {}) as Record<string, string>;
    const hasAuth = incoming.Authorization && incoming.Authorization !== "null";
    if (hasAuth) return;

    const token =
      typeof window !== "undefined" ? localStorage.getItem("frotnnedn_user") : null;
    const parsed = token ? JSON.parse(token) : null;
    const accessToken = parsed?.access_token;
    if (accessToken) {
      params.header = { ...incoming, Authorization: `Bearer ${accessToken}` };
    }
  },
});

export type { paths };
