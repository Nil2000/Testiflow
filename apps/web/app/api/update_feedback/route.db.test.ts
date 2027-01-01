import { afterAll, afterEach, beforeAll, expect, test, vi } from "vitest";
import { NextRequest } from "next/server";
import { db } from "@repo/db";
import { createSpaceFor, createUser, deleteFixtures } from "@/test/fixtures";
import { PUT } from "./route";

const KEY = "test-internal-key";
let spaceId: string;
let feedbackId: string;
let otherSpaceId: string;

beforeAll(async () => {
  vi.stubEnv("INTERNAL_API_KEY", KEY);
  const { id: userId } = await createUser();
  const space = await createSpaceFor(userId);
  spaceId = space.id;
  feedbackId = space.feedbacks[0].id;
  otherSpaceId = (await createSpaceFor(userId)).id;
});
afterEach(() => {
  vi.restoreAllMocks();
});
afterAll(async () => {
  vi.unstubAllEnvs();
  await deleteFixtures();
});

const send = (body: unknown, authorization: string | null = `Bearer ${KEY}`) =>
  PUT(
    new NextRequest("http://localhost/api/update_feedback", {
      method: "PUT",
      headers: authorization ? { Authorization: authorization } : {},
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );

const result = () => ({
  feedbackId,
  spaceId,
  isSpam: true,
  sentiment: "POSITIVE",
  spamStatus: "COMPLETED",
  sentimentStatus: "COMPLETED",
});

const readFeedback = () =>
  db.feedback.findUniqueOrThrow({ where: { id: feedbackId } });

/** Sends each request and checks that none of them changed the testimonial. */
async function expectRefused(
  status: number,
  requests: (() => Promise<Response>)[],
) {
  const before = await readFeedback();
  for (const request of requests) {
    expect((await request()).status).toBe(status);
  }
  expect(await readFeedback()).toEqual(before);
}

test("refuses a missing or wrong key", async () => {
  await expectRefused(401, [
    () => send(result(), null),
    () => send(result(), "Bearer"),
    () => send(result(), "Bearer wrong"),
  ]);
});

test("refuses every key when none is configured", async () => {
  vi.stubEnv("INTERNAL_API_KEY", undefined);
  try {
    await expectRefused(401, [
      () => send(result(), null),
      () => send(result(), "Bearer undefined"),
    ]);
  } finally {
    vi.stubEnv("INTERNAL_API_KEY", KEY);
  }
});

test("refuses an unknown space or feedback, or a mismatched pair", async () => {
  await expectRefused(404, [
    () => send({ ...result(), spaceId: "missing" }),
    () => send({ ...result(), feedbackId: "missing" }),
    () => send({ ...result(), spaceId: otherSpaceId }),
  ]);
});

test.each([
  ["a body that is not JSON", () => "not json"],
  ["a null body", () => "null"],
  ["no feedbackId", () => ({ ...result(), feedbackId: undefined })],
  ["no spaceId", () => ({ ...result(), spaceId: undefined })],
  ["a filter as an id", () => ({ ...result(), feedbackId: { not: "" } })],
  ["an unknown sentiment", () => ({ ...result(), sentiment: "HAPPY" })],
  ["an unknown spamStatus", () => ({ ...result(), spamStatus: "DONE" })],
  [
    "an unknown sentimentStatus",
    () => ({ ...result(), sentimentStatus: "DONE" }),
  ],
  ["a text isSpam", () => ({ ...result(), isSpam: "yes" })],
])("refuses %s", async (_name, body) => {
  await expectRefused(400, [() => send(body())]);
});

test("records a failure, then a result", async () => {
  // What the processor sends when analysis fails: no sentiment.
  const failed = await send({
    ...result(),
    isSpam: false,
    sentiment: "",
    spamStatus: "FAILED",
    sentimentStatus: "FAILED",
  });
  expect(failed.status).toBe(200);
  expect(await readFeedback()).toMatchObject({
    isSpam: false,
    sentiment: "NEUTRAL",
    spamStatus: "FAILED",
    sentimentStatus: "FAILED",
  });

  expect((await send(result())).status).toBe(200);
  expect(await readFeedback()).toMatchObject({
    isSpam: true,
    sentiment: "POSITIVE",
    spamStatus: "COMPLETED",
    sentimentStatus: "COMPLETED",
  });
});

test("answers 500 when the database fails, so the processor retries", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(db.space, "findFirst").mockRejectedValueOnce(new Error("down"));
  expect((await send(result())).status).toBe(500);
  expect(log).toHaveBeenCalled();
});
