import { NextRequest } from "next/server";
import { afterAll, beforeAll, describe, expect, test, vi } from "vitest";
import { db } from "@repo/db";
import {
  archiveFeedback,
  deleteFeedback,
  toggleWallOfLove,
  unarchiveFeedback,
  updateFeedbackStyleSettings,
} from "@/actions/feedbackActions";
import {
  changeSpaceStatus,
  deleteSpace,
  getSpaces,
  saveWallOfLoveSettings,
  toggleSentimentAnalysis,
  toggleSpamDetection,
  updateSpace,
  updateThanksSpace,
} from "@/actions/spaceActions";
import { updateThemeForSpace } from "@/actions/themeActions";
import { GET as getMetrics } from "@/app/api/metrics/route";
import { GET as getSpaceByName } from "@/app/api/public-space/[spaceName]/route";
import { GET as getSpace } from "@/app/api/space/[id]/route";
import { GET as getSpaceList } from "@/app/api/spaces/route";
import { GET as getTestimonials } from "@/app/api/testimonials/route";
import { METRIC_PAGE } from "@/lib/constants";
import { signInAs } from "@/test/fake-auth";
import { createSpaceFor, createUser, deleteFixtures } from "@/test/fixtures";

vi.mock("@/lib/auth", () => import("@/test/fake-auth"));

type TestSpace = Awaited<ReturnType<typeof createSpaceFor>>;

let ownerId: string;
let intruderId: string;
let space: TestSpace;

beforeAll(async () => {
  ownerId = (await createUser()).id;
  intruderId = (await createUser()).id;
  space = await createSpaceFor(ownerId);
});
afterAll(deleteFixtures);

const readSpace = (id: string) =>
  db.space.findUnique({
    where: { id },
    include: { thankyouSpace: true, feedbacks: true, questions: true },
  });

const changes: Record<
  string,
  (space: TestSpace) => Promise<{ error?: unknown }>
> = {
  updateSpace: (s) =>
    updateSpace(s.id, {
      headerTitle: "Changed",
      customMessage: "Changed",
      questionList: [{ id: "1", title: "Changed?", maxLength: 100 }],
      collectionType: "TEXT",
      collectStarRating: true,
    }),
  updateThanksSpace: (s) =>
    updateThanksSpace({
      id: s.thankyouSpace!.id,
      title: "Changed",
      message: "Changed",
    }),
  changeSpaceStatus: (s) => changeSpaceStatus(s.id, false),
  saveWallOfLoveSettings: (s) =>
    saveWallOfLoveSettings(s.id, { style: "carousel", styleOptions: {} }),
  toggleSentimentAnalysis: (s) => toggleSentimentAnalysis(s.id, true),
  toggleSpamDetection: (s) => toggleSpamDetection(s.id, true),
  deleteSpace: (s) => deleteSpace(s.id),
  updateThemeForSpace: (s) =>
    updateThemeForSpace({
      spaceId: s.id,
      theme: "sunrise",
      themeOptions: null,
    }),
  toggleWallOfLove: (s) => toggleWallOfLove(s.feedbacks[0].id, false),
  archiveFeedback: (s) => archiveFeedback(s.feedbacks[0].id),
  unarchiveFeedback: (s) => unarchiveFeedback(s.feedbacks[0].id),
  updateFeedbackStyleSettings: (s) =>
    updateFeedbackStyleSettings(
      s.feedbacks[0].id,
      {} as Parameters<typeof updateFeedbackStyleSettings>[1],
    ),
  deleteFeedback: (s) => deleteFeedback(s.feedbacks[0].id),
};

describe.each(Object.entries(changes))("%s", (_name, change) => {
  test("is refused for another user and when signed out", async () => {
    signInAs(intruderId);
    expect((await change(space)).error).toMatch(/not found or unauthorized/);

    signInAs(null);
    expect((await change(space)).error).toBe("Unauthorized");

    expect(await readSpace(space.id)).toEqual(space);
  });

  test("works for the owner", async () => {
    const ownSpace = await createSpaceFor(ownerId);
    signInAs(ownerId);

    expect((await change(ownSpace)).error ?? null).toBeNull();
    expect(await readSpace(ownSpace.id)).not.toEqual(ownSpace);
  });
});

const request = (query = "") =>
  new NextRequest(`http://localhost:3000/api/test?${query}`);

const reads: Record<string, (space: TestSpace) => Promise<Response>> = {
  "/api/space/[id]": (s) =>
    getSpace(request(), { params: Promise.resolve({ id: s.id }) }),
  "/api/public-space/[spaceName]": (s) =>
    getSpaceByName(request(), {
      params: Promise.resolve({ spaceName: s.name }),
    }),
  "/api/testimonials": (s) => getTestimonials(request(`spaceId=${s.id}`)),
};

describe.each(Object.entries(reads))("GET %s", (_name, read) => {
  test("returns data to the owner only", async () => {
    signInAs(ownerId);
    expect((await read(space)).status).toBe(200);

    signInAs(intruderId);
    expect((await read(space)).status).toBe(403);

    signInAs(null);
    expect((await read(space)).status).toBe(401);
  });
});

test("GET /api/metrics is refused for another user", async () => {
  signInAs(intruderId);
  const query = `spaceId=${space.id}&days=7&page=${METRIC_PAGE.WALL_PAGE}`;
  expect((await getMetrics(request(query))).status).toBe(403);
});

test("a deleted space is out of reach, even for its owner", async () => {
  const deleted = await createSpaceFor(ownerId, { deletedAt: new Date() });
  signInAs(ownerId);
  expect((await changes.changeSpaceStatus(deleted)).error).toBeTruthy();
  expect((await changes.toggleWallOfLove(deleted)).error).toBeTruthy();
  expect((await changes.updateThanksSpace(deleted)).error).toBeTruthy();
  expect((await reads["/api/testimonials"](deleted)).status).toBe(403);
});

test("space lists hold only the user's own spaces", async () => {
  const own = await createSpaceFor(intruderId);
  const expected = [{ id: own.id, name: own.name, logo: null }];
  signInAs(intruderId);
  expect(await getSpaces()).toEqual(expected);
  expect((await (await getSpaceList()).json()).data).toEqual(expected);
});
