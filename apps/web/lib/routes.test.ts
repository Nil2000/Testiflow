import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, test } from "vitest";
import { spaceSchema } from "@/schemas/spaceSchema";
import { isReservedSpaceSegment, requiresAuthentication } from "./routes";

test.each([
  "/dashboard",
  "/dashboard/spaces/create",
  "/space/abc",
  "/buy-premium",
  "/api/spaces",
  "/api/space/abc",
  "/api/testimonials",
  "/api/public-space/acme",
  "/api/metrics",
  // Only look like the public /api/auth and /api/update_feedback.
  "/api/authors",
  "/api/update_feedback_all",
])("%s requires a session", (path) => {
  expect(requiresAuthentication(path)).toBe(true);
});

test.each([
  "/",
  "/auth/signin",
  "/acme",
  "/acme/wall-of-love",
  "/embed/abc",
  "/embed/wall/acme",
  "/api/auth/session",
  "/api/update_feedback",
  "/api/update_feedback/",
  // Spaces whose names start like a private page.
  "/dashboard-tips",
  "/spaceship",
  "/buy-premium-club/wall-of-love",
])("%s is public", (path) => {
  expect(requiresAuthentication(path)).toBe(false);
});

/** First URL segments under a folder, looking through route groups like (legal). */
function firstSegments(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (!entry.isDirectory() || /^[[_]/.test(entry.name)) return [];
    return entry.name.startsWith("(")
      ? firstSegments(resolve(dir, entry.name))
      : [entry.name];
  });
}

describe("reserved space names", () => {
  test("cover every top-level app route", () => {
    const segments = firstSegments(resolve(import.meta.dirname, "../app"));
    expect(segments).toContain("dashboard");
    expect(segments.filter((s) => !isReservedSpaceSegment(s))).toEqual([]);
  });

  test("are rejected when creating a space", () => {
    const parse = (name: string) =>
      spaceSchema.shape.spaceName.safeParse(name).success;
    expect(parse("Dashboard")).toBe(false);
    expect(parse("Buy Premium")).toBe(false);
    expect(parse("Dashboard Tips")).toBe(true);
  });
});
