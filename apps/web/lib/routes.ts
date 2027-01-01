/**
 * Route access model:
 * - Public routes: no session required
 * - Auth routes: sign-in flow; redirect to dashboard when already signed in
 * - Private routes: session required (pages and most API routes)
 */

export const DEFAULT_REDIRECT = "/dashboard";

export const authPrefix = "/api/auth";

/** Exact paths for auth pages (also matched by prefix below). */
export const authRoutes = [
  "/auth/signin",
  "/auth/error",
  "/auth/reset",
  "/auth/reset-password",
];

/** Page prefixes that require a signed-in user. */
export const privateRoutePrefixes = [
  "/dashboard",
  "/space",
  "/buy-premium",
];

/**
 * API paths that are intentionally public (no session).
 * All other `/api/*` routes require authentication at the middleware layer.
 */
export const publicApiPrefixes = [authPrefix, "/api/update_feedback"];

/**
 * First URL segments reserved for app routes — not valid public space names.
 * Prevents `/dashboard` etc. from being treated as a space slug.
 */
export const reservedPathSegments = new Set([
  "dashboard",
  "space",
  "buy-premium",
  "auth",
  "api",
  "embed",
  "not-found",
  "signed-in-home",
  "404",
  "_next",
  "og",
  "privacy",
  "terms",
]);

/** Matches whole segments, so "/dashboard" does not match a space at "/dashboard-tips". */
function isUnderPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/** NextAuth's own endpoints. */
export function isAuthApiRoute(pathname: string): boolean {
  return isUnderPrefix(pathname, authPrefix);
}

export function isAuthRoute(pathname: string): boolean {
  return (
    authRoutes.includes(pathname) ||
    pathname.startsWith("/auth/")
  );
}

export function isPrivatePageRoute(pathname: string): boolean {
  return privateRoutePrefixes.some((prefix) =>
    isUnderPrefix(pathname, prefix)
  );
}

export function isPublicApiRoute(pathname: string): boolean {
  return publicApiPrefixes.some((prefix) => isUnderPrefix(pathname, prefix));
}

/** Any `/api/*` route that is not explicitly public requires a session. */
export function isPrivateApiRoute(pathname: string): boolean {
  if (!pathname.startsWith("/api/")) {
    return false;
  }
  return !isPublicApiRoute(pathname);
}

export function requiresAuthentication(pathname: string): boolean {
  return isPrivatePageRoute(pathname) || isPrivateApiRoute(pathname);
}

export function isReservedSpaceSegment(segment: string): boolean {
  return reservedPathSegments.has(segment.toLowerCase());
}

/** Converts a typed space name to its public URL segment: "Café & Co" -> "cafe-co". */
export function toSpaceSlug(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** @deprecated Use `isPrivatePageRoute` — kept for any external imports */
export const protectedRoutes = privateRoutePrefixes;
