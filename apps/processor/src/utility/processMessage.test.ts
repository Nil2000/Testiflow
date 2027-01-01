import { afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test";
import { OPENROUTER_API_URL, OPENROUTER_VIDEO_MODEL } from "../constants";
import type { Feedback } from "../types";
import { processTextMessage } from "./processTextMessage";
import { processVideoMessage } from "./processVideoMessage";

const APP_URL = "http://web.test";
const VIDEO_URL = "http://files.test/video.mp4";
const TRANSCRIPT = "transcript of the video";

type Kind = "transcription" | "spam" | "sentiment" | "callback";
type Call = { kind: Kind; text: string; body: Record<string, unknown> };

const savedEnv = { ...process.env };
let calls: Call[];
let authorizations: Record<string, string | null>;
let replies: Record<Kind, () => Response>;
let spies: { mockRestore: () => void }[];

const answer = (content: string) => () =>
  Response.json({ choices: [{ message: { content } }] });

const kindOf = (url: string, text: string, model: unknown): Kind => {
  if (url === `${APP_URL}/api/update_feedback/`) return "callback";
  // Nothing may reach the real network.
  if (url !== OPENROUTER_API_URL) throw new Error(`Unexpected URL: ${url}`);
  if (model === OPENROUTER_VIDEO_MODEL) return "transcription";
  return text.includes("sentiment") ? "sentiment" : "spam";
};

beforeEach(() => {
  process.env.APP_URL = APP_URL;
  process.env.INTERNAL_API_KEY = "internal-key";
  process.env.OPENROUTER_API_KEY = "openrouter-key";
  calls = [];
  authorizations = {};
  replies = {
    transcription: answer(TRANSCRIPT),
    spam: answer("No"),
    sentiment: answer("Positive"),
    callback: () => Response.json({}),
  };

  const fakeFetch = async (
    input: string | URL | Request,
    init?: RequestInit,
  ) => {
    const text = String(init?.body);
    const body = JSON.parse(text);
    const kind = kindOf(String(input), text, body.model);
    calls.push({ kind, text, body });
    authorizations[kind] = new Headers(init?.headers).get("Authorization");
    return replies[kind]();
  };
  spies = [
    spyOn(globalThis, "fetch").mockImplementation(
      fakeFetch as unknown as typeof fetch,
    ),
    ...(["log", "warn", "error"] as const).map((level) =>
      spyOn(console, level).mockImplementation(() => {}),
    ),
  ];
});
afterEach(() => {
  for (const spy of spies) spy.mockRestore();
  for (const key of ["APP_URL", "INTERNAL_API_KEY", "OPENROUTER_API_KEY"]) {
    if (savedEnv[key] === undefined) delete process.env[key];
    else process.env[key] = savedEnv[key];
  }
});

const feedback: Feedback = {
  id: "feedback-1",
  spaceId: "space-1",
  answer: "A great product",
  videoUrl: null,
  name: "Visitor",
  email: "visitor@example.test",
  isSentimentEnabled: true,
  isSpamEnabled: true,
  isVideo: false,
};
const video: Feedback = {
  ...feedback,
  answer: null,
  videoUrl: VIDEO_URL,
  isVideo: true,
};

const kinds = () => calls.map((call) => call.kind);
const textSentTo = (kind: Kind) =>
  calls.find((call) => call.kind === kind)?.text;
const callbacks = () =>
  calls.filter((call) => call.kind === "callback").map((call) => call.body);

const ids = { feedbackId: "feedback-1", spaceId: "space-1" };
const completed = { spamStatus: "COMPLETED", sentimentStatus: "COMPLETED" };
const failed = {
  ...ids,
  isSpam: false,
  sentiment: "",
  spamStatus: "FAILED",
  sentimentStatus: "FAILED",
};

describe.each([
  { name: "text", process: processTextMessage, message: feedback },
  { name: "video", process: processVideoMessage, message: video },
])("$name message", ({ process: run, message }) => {
  const isVideo = message.isVideo;

  test("reports the analysis", async () => {
    replies.spam = answer("Yes");
    await run(message);

    expect(kinds()).toEqual([
      ...(isVideo ? (["transcription"] as const) : []),
      "spam",
      "sentiment",
      "callback",
    ]);
    expect(callbacks()).toEqual([
      { ...ids, isSpam: true, sentiment: "POSITIVE", ...completed },
    ]);
    expect(authorizations).toMatchObject({
      spam: "Bearer openrouter-key",
      callback: "Bearer internal-key",
    });
  });

  test.each([
    { isSpamEnabled: true, isSentimentEnabled: false, sentiment: "" },
    { isSpamEnabled: false, isSentimentEnabled: true, sentiment: "POSITIVE" },
  ])("runs only the analysis that is on: %o", async (settings) => {
    const { sentiment, ...flags } = settings;
    await run({ ...message, ...flags });

    expect(kinds().includes("spam")).toBe(flags.isSpamEnabled);
    expect(kinds().includes("sentiment")).toBe(flags.isSentimentEnabled);
    expect(callbacks()).toEqual([
      { ...ids, isSpam: false, sentiment, ...completed },
    ]);
  });

  test.each([true, false])(
    "empty input is spam only if spam detection is on (%p)",
    async (isSpamEnabled) => {
      await run({ ...message, answer: null, videoUrl: null, isSpamEnabled });

      expect(kinds()).toEqual(["callback"]);
      expect(callbacks()).toEqual([
        { ...ids, isSpam: isSpamEnabled, sentiment: "", ...completed },
      ]);
    },
  );

  const steps: Kind[] = isVideo
    ? ["transcription", "spam", "sentiment"]
    : ["spam", "sentiment"];
  test.each(steps)(
    "marks both statuses failed when %s fails",
    async (step) => {
      replies.spam = answer("Yes");
      replies[step] = () => new Response(null, { status: 401 });
      await run(message);

      // A permanent error is not retried.
      expect(kinds().filter((kind) => kind === step)).toHaveLength(1);
      expect(callbacks()).toEqual([failed]);
    },
  );

  test("does not throw when the callback is refused", async () => {
    replies.callback = () => new Response(null, { status: 404 });
    await run(message);

    expect(callbacks()).toEqual([
      { ...ids, isSpam: false, sentiment: "POSITIVE", ...completed },
      failed,
    ]);
  });
});

test("the transcript is what gets analysed", async () => {
  await processVideoMessage({ ...video, answer: "typed text" });

  expect(textSentTo("transcription")).toContain(VIDEO_URL);
  for (const kind of ["spam", "sentiment"] as const) {
    expect(textSentTo(kind)).toContain(TRANSCRIPT);
    expect(textSentTo(kind)).not.toContain("typed text");
  }
});

test("an empty transcript is a failure", async () => {
  replies.transcription = answer("");
  await processVideoMessage(video);

  expect(kinds()).toEqual(["transcription", "callback"]);
  expect(callbacks()).toEqual([failed]);
});

test("an unexpected sentiment counts as neutral", async () => {
  replies.sentiment = answer("I am not sure");
  await processTextMessage(feedback);

  expect(callbacks()).toMatchObject([{ sentiment: "NEUTRAL" }]);
});

test("temporary errors from OpenRouter and the callback are retried", async () => {
  const failOnce = (reply: () => Response) => {
    let first = true;
    return () => {
      if (!first) return reply();
      first = false;
      return new Response(null, { status: 503 });
    };
  };
  replies.spam = failOnce(answer("Yes"));
  replies.callback = failOnce(() => Response.json({}));
  await processTextMessage(feedback);

  const result = { ...ids, isSpam: true, sentiment: "POSITIVE", ...completed };
  expect(kinds()).toEqual(["spam", "spam", "sentiment", "callback", "callback"]);
  expect(callbacks()).toEqual([result, result]);
});
