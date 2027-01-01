import { afterAll, beforeEach, describe, expect, test, vi } from "vitest";
import { db } from "@repo/db";
import { sendMessageToQueue } from "@/lib/queue/sendMessage";
import {
  deleteStoredVideo,
  publishPendingVideo,
} from "@/lib/storage/videoStorage";
import { createSpaceFor, createUser, deleteFixtures } from "@/test/fixtures";
import { submitTextFeedback, submitVideoFeedback } from "./feedbackActions";

vi.mock("@/lib/auth", () => import("@/test/fake-auth"));
vi.mock("@/lib/queue/sendMessage");
vi.mock("@/lib/storage/videoStorage");

const UPLOAD_KEY = "pending/space/video.mp4";
const PUBLIC_KEY = "public/space/video.mp4";
const VIDEO_URL = "https://cdn.test/public/space/video.mp4";

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(sendMessageToQueue).mockResolvedValue({ message: "Sent" });
  vi.mocked(publishPendingVideo).mockResolvedValue({
    key: PUBLIC_KEY,
    url: VIDEO_URL,
  });
});
afterAll(deleteFixtures);

const visitor = {
  name: "Visitor",
  email: "visitor@example.test",
  rating: 4,
  permission: true,
};
const answer = "This product saved our team many hours.";

type Values = typeof visitor & { answer: string };
type SpaceOptions = Parameters<typeof createSpaceFor>[1];

async function createEmptySpace(
  options: SpaceOptions = {},
  user: Parameters<typeof createUser>[0] = {},
) {
  const { id: userId } = await createUser(user);
  return createSpaceFor(userId, { feedbacks: undefined, ...options });
}

const savedFeedback = (spaceId: string) =>
  db.feedback.findMany({ where: { spaceId } });

const queuedMessages = () =>
  vi
    .mocked(sendMessageToQueue)
    .mock.calls.map(([message]) => JSON.parse(message));

const text = {
  submit: (spaceId: string, values: Partial<Values> = {}) =>
    submitTextFeedback(spaceId, { ...visitor, answer, ...values }),
  saved: { feedbackType: "TEXT", answer, videoUrl: null },
  queued: { isVideo: false, answer },
  otherType: "VIDEO" as const,
};
const video = {
  submit: (spaceId: string, values: Partial<Values> = {}) =>
    submitVideoFeedback(spaceId, UPLOAD_KEY, { ...visitor, ...values }),
  saved: { feedbackType: "VIDEO", answer: null, videoUrl: VIDEO_URL },
  queued: { isVideo: true, videoUrl: VIDEO_URL },
  otherType: "TEXT" as const,
};

describe.each([
  ["text", text],
  ["video", video],
])("submitting %s", (_name, { submit, saved, queued, otherType }) => {
  test("saves the testimonial, hidden until the owner approves it", async () => {
    const space = await createEmptySpace({ collectStar: true });
    // A crafted request may send fields that only the owner can set.
    const extra = { addToWallOfLove: true, isArchived: true };

    expect(await submit(space.id, extra as Partial<Values>)).toEqual({
      message: "Feedback submitted",
    });

    const feedbacks = await savedFeedback(space.id);
    expect(feedbacks).toHaveLength(1);
    expect(feedbacks[0]).toMatchObject({
      ...visitor,
      ...saved,
      addToWallOfLove: false,
      isArchived: false,
    });
  });

  test("refuses invalid fields", async () => {
    const space = await createEmptySpace();
    const invalid: Partial<Values>[] = [
      { name: "" },
      { email: "not-an-email" },
      { permission: false },
      { rating: 6 },
    ];
    for (const values of invalid) {
      expect(await submit(space.id, values)).toEqual({
        error: "Invalid fields",
      });
    }
    expect(await savedFeedback(space.id)).toEqual([]);
  });

  test.each<[string, SpaceOptions]>([
    ["an unpublished space", { isPublished: false }],
    ["a deleted space", { deletedAt: new Date() }],
    ["a space for the other type", { collectionType: otherType }],
  ])("is refused by %s", async (_name, options) => {
    const space = await createEmptySpace(options);
    expect(await submit(space.id)).toHaveProperty("error");
    expect(await savedFeedback(space.id)).toEqual([]);
    expect(publishPendingVideo).not.toHaveBeenCalled();
  });

  test("handles the rating as the space asks", async () => {
    const withStars = await createEmptySpace({ collectStar: true });
    expect(await submit(withStars.id, { rating: 0 })).toEqual({
      error: "Rating is required",
    });
    expect(await savedFeedback(withStars.id)).toEqual([]);

    const withoutStars = await createEmptySpace({ collectStar: false });
    await submit(withoutStars.id, { rating: 5 });
    expect((await savedFeedback(withoutStars.id))[0].rating).toBe(0);
  });

  test.each([
    { spam: true, sentiment: true },
    { spam: true, sentiment: false },
    { spam: false, sentiment: true },
  ])("queues analysis: %o", async ({ spam, sentiment }) => {
    const space = await createEmptySpace({
      isSpamEnabled: spam,
      isSentimentEnabled: sentiment,
    });
    await submit(space.id);

    const [feedback] = await savedFeedback(space.id);
    expect(queuedMessages()).toEqual([
      {
        id: feedback.id,
        spaceId: space.id,
        name: visitor.name,
        email: visitor.email,
        isSpamEnabled: spam,
        isSentimentEnabled: sentiment,
        ...queued,
      },
    ]);
    expect(feedback).toMatchObject({
      spamStatus: "PENDING",
      sentimentStatus: "PENDING",
    });
  });

  test("does not queue when the settings or the plan rule it out", async () => {
    const enabled = { isSpamEnabled: true, isSentimentEnabled: true };
    const spaces = [
      await createEmptySpace(),
      await createEmptySpace(enabled, { plan: "FREE" }),
      await createEmptySpace(enabled, { trialEndDate: new Date(0) }),
    ];
    for (const space of spaces) {
      await submit(space.id);
      expect(await savedFeedback(space.id)).toHaveLength(1);
    }
    expect(sendMessageToQueue).not.toHaveBeenCalled();
  });
});

test("refuses a text answer that is too short", async () => {
  const space = await createEmptySpace();
  expect(await text.submit(space.id, { answer: "Nice" })).toEqual({
    error: "Invalid fields",
  });
});

describe("video files", () => {
  test("removes the pending upload once the testimonial is saved", async () => {
    const space = await createEmptySpace();
    await video.submit(space.id);
    expect(publishPendingVideo).toHaveBeenCalledWith(space.id, UPLOAD_KEY);
    expect(vi.mocked(deleteStoredVideo).mock.calls).toEqual([[UPLOAD_KEY]]);
  });

  test("saves nothing when the upload is rejected", async () => {
    vi.mocked(publishPendingVideo).mockResolvedValue({ error: "Too large" });
    const space = await createEmptySpace();
    expect(await video.submit(space.id)).toEqual({ error: "Too large" });
    expect(await savedFeedback(space.id)).toEqual([]);
  });

  test("removes the public copy when saving fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const space = await createEmptySpace();
    // Postgres cannot store a null character.
    expect(await video.submit(space.id, { name: "a\u0000" })).toEqual({
      error: "Failed to submit feedback",
    });
    expect(vi.mocked(deleteStoredVideo).mock.calls).toEqual([[PUBLIC_KEY]]);
  });
});
