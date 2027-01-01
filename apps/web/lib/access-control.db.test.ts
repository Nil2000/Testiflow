import { afterAll, expect, test, vi } from "vitest";
import { randomUUID } from "node:crypto";
import { db } from "@repo/db";
import {
  createSpace,
  getTestimonialsForWallOfLove,
  saveWallOfLoveSettings,
  toggleSentimentAnalysis,
  toggleSpamDetection,
} from "@/actions/spaceActions";
import { updateThemeForSpace } from "@/actions/themeActions";
import { signInAs } from "@/test/fake-auth";
import { createSpaceFor, createUser, deleteFixtures } from "@/test/fixtures";
import { checkUserAccess } from "./access-control";

vi.mock("@/lib/auth", () => import("@/test/fake-auth"));

afterAll(deleteFixtures);

const yesterday = () => new Date(Date.now() - 24 * 60 * 60 * 1000);

const newSpace = () => ({
  spaceName: `test-${randomUUID()}`,
  headerTitle: "Title",
  customMessage: "Message",
  questionList: [],
  collectionType: "TEXT" as const,
  collectStarRating: false,
});

test("stops a free user at one space, not counting deleted ones", async () => {
  const user = await createUser({ plan: "FREE" });
  await createSpaceFor(user.id, { deletedAt: new Date() });
  signInAs(user.id);

  expect(await createSpace(newSpace())).toEqual({
    message: "Space created successfully",
  });
  expect(await createSpace(newSpace())).toMatchObject({
    limitReached: true,
    currentUsage: 1,
    limit: 1,
  });
  expect(
    await db.space.count({ where: { createdById: user.id, deletedAt: null } }),
  ).toBe(1);
});

test("does not limit spaces on Enterprise", async () => {
  const user = await createUser({ plan: "ENTERPRISE" });
  for (let i = 0; i < 4; i++) await createSpaceFor(user.id);
  expect(await checkUserAccess(user.id, "space")).toEqual({ hasAccess: true });
});

test("an expired trial falls back to the free limits", async () => {
  const user = await createUser({ plan: "PRO", trialEndDate: yesterday() });
  await createSpaceFor(user.id);

  expect(await checkUserAccess(user.id, "space")).toMatchObject({
    hasAccess: false,
    limit: 1,
  });
  for (const feature of ["aiSpam", "aiSentiment", "customBranding"] as const) {
    expect((await checkUserAccess(user.id, feature)).hasAccess).toBe(false);
  }
});

test("a free user cannot turn on paid features", async () => {
  const user = await createUser({ plan: "FREE" });
  const space = await createSpaceFor(user.id);
  signInAs(user.id);

  expect(await toggleSentimentAnalysis(space.id, true)).toHaveProperty("error");
  expect(await toggleSpamDetection(space.id, true)).toHaveProperty("error");
  const branding = await saveWallOfLoveSettings(space.id, {
    style: "list",
    styleOptions: {},
    hideBranding: true,
  });
  expect(branding.error).toMatch(/not available on the FREE plan/);
  // Accepted, but a font is a paid option, so it must not be stored.
  await updateThemeForSpace({
    spaceId: space.id,
    theme: null,
    themeOptions: { font: "Lobster" },
  });

  const saved = await db.space.findUniqueOrThrow({ where: { id: space.id } });
  expect(saved).toMatchObject({
    isSentimentEnabled: false,
    isSpamEnabled: false,
    theme: { theme: null, themeOptions: {} },
  });
});

test("branding comes back on the public wall when a trial expires", async () => {
  const theme = { wallOfLove: { style: "list", hideBranding: true } };
  const active = await createUser();
  const expired = await createUser({ trialEndDate: yesterday() });

  const hidesBranding = async (userId: string) => {
    const { name } = await createSpaceFor(userId, { theme });
    const wall = await getTestimonialsForWallOfLove(name);
    return wall.wallOfLoveSettings?.hideBranding;
  };
  expect(await hidesBranding(active.id)).toBe(true);
  expect(await hidesBranding(expired.id)).toBe(false);
});
