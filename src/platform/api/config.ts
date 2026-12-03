/**
 * Single source of truth for the backend API origin.
 *
 * Set NEXT_PUBLIC_API_BASE_URL to point at a different backend (for example
 * http://localhost:8000 when running a local API). When it is unset we fall
 * back to the local API during development and the deployed backend in
 * production, so a production build never calls localhost.
 *
 * Loopback values (localhost / 127.0.0.1) are ignored in production builds
 * even when the env var is set, so a stray `.env.local` or a misconfigured
 * host environment cannot ship a build that calls the developer machine.
 */
const PRODUCTION_API_BASE_URL = "https://backend-fztpl.onrender.com";
const DEVELOPMENT_API_BASE_URL = "http://localhost:8000";

const configuredBaseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(
  /\/+$/,
  ""
);

const isLoopback = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(
  configuredBaseUrl
);

const isProduction = process.env.NODE_ENV === "production";

const resolvedBaseUrl =
  configuredBaseUrl && !(isProduction && isLoopback)
    ? configuredBaseUrl
    : isProduction
      ? PRODUCTION_API_BASE_URL
      : DEVELOPMENT_API_BASE_URL;

export const API_BASE_URL = resolvedBaseUrl.replace(/\/+$/, "");
