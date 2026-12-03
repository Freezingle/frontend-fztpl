/**
 * Central API client built on openapi-fetch.
 *
 * The backend exposes an OpenAPI spec at /openapi.json and all documented
 * endpoints live under /api/v1. Every request path below is relative to that
 * base, so a call to the `list_services` path resolves to `<base>/api/v1/services`
 * where `<base>` comes from `API_BASE_URL` (see src/platform/api/config.ts).
 */

import createClient from "openapi-fetch";
import {
  getAccessToken,
  isTokenExpiring,
  refreshAccessToken,
} from "@/platform/auth/tokens";
import { API_BASE_URL } from "@/platform/api/config";
import type { paths } from "./types";

export const apiClient = createClient<paths>({
  baseUrl: API_BASE_URL,
});

// Attach the Authorization header on every request that does not already
// carry one. Client-level middleware runs before every request (GET, POST,
// PUT, PATCH, DELETE), so this covers listing services, creating a service or
// booking, logging in, registering, and fetching the current user.
//
// openapi-fetch builds the outgoing `Request` *before* running middleware,
// so writing to `params.header` at this point has no effect. The token has to
// go onto the Request itself, which is the object that is handed to `fetch`.
//
// Requests that already carry an Authorization header are left untouched so
// we never overwrite the access token the backend just issued (e.g. the
// login flow posts credentials and expects a fresh token back).
//
// If the stored access token is expired (or about to expire), the refresh
// token is exchanged for a new pair before the request is sent. Concurrent
// refreshes are de-duplicated inside the token module.
apiClient.use({
  onRequest: async ({ request }) => {
    const existing = request.headers.get("Authorization");
    if (existing && existing !== "null") return;

    let accessToken = getAccessToken();

    if (accessToken && isTokenExpiring(accessToken)) {
      accessToken = (await refreshAccessToken()) ?? accessToken;
    }

    if (accessToken) {
      request.headers.set("Authorization", `Bearer ${accessToken}`);
    }
  },
});

export type { paths };
