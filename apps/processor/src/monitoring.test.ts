import { afterAll, beforeAll, beforeEach, expect, spyOn, test } from "bun:test";
import * as Sentry from "@sentry/bun";
import { monitoringOptions, reportError, startMonitoring } from "./monitoring";
import type { Feedback } from "./types";
import { processTextMessage } from "./utility/processTextMessage";
import { processVideoMessage } from "./utility/processVideoMessage";

const feedback: Feedback = {
  id: "feedback-1",
  spaceId: "space-1",
  answer: "Lovely product",
  videoUrl: "http://files.test/video.mp4",
  name: "Ada Visitor",
  email: "ada@example.test",
  isSentimentEnabled: true,
  isSpamEnabled: true,
  isVideo: false,
};
const PERSONAL = /Ada Visitor|ada@example|Lovely product|spoken words/;

const env = { ...process.env };
let sent: string[];
let logged: string;
let fetchSpy: { mockRestore: () => void };
const consoleSpies = (["log", "warn", "error"] as const).map((level) =>
  spyOn(console, level).mockImplementation((...args: unknown[]) => {
    logged += `${Bun.inspect(args)}\n`;
  }),
);

beforeAll(() => {
  process.env.APP_URL = "http://web.test";
  process.env.OPENROUTER_API_KEY = "key";
  delete process.env.SENTRY_DSN;
});
beforeEach(() => {
  sent = [];
  logged = "";
});
afterAll(async () => {
  await Sentry.close();
  fetchSpy?.mockRestore();
  for (const spy of consoleSpies) spy.mockRestore();
  for (const key of ["APP_URL", "OPENROUTER_API_KEY", "SENTRY_DSN"]) {
    if (env[key] === undefined) delete process.env[key];
    else process.env[key] = env[key];
  }
});

/** The transcription works, text analysis is refused, the callback works. */
const fakeFetch = async (input: unknown, init?: RequestInit) => {
  if (String(input).startsWith("http://web.test")) return Response.json({});
  if (String(init?.body).includes("video_url")) {
    return Response.json({
      choices: [{ message: { content: "spoken words" } }],
    });
  }
  return new Response(null, { status: 401 });
};

const startTestMonitoring = () => {
  Sentry.init({
    ...monitoringOptions,
    // The source lines around an error would include this file's sample data.
    dataCollection: { ...monitoringOptions.dataCollection, frameContextLines: 0 },
    dsn: "https://key@errors.invalid/1",
    // Set in CI, where it would turn on session records.
    release: "test",
    sendClientReports: false,
    // Keeps reports in memory instead of sending them.
    transport: () => ({
      send: async (envelope: unknown[]) => {
        sent.push(JSON.stringify(envelope[1]));
        return {};
      },
      flush: async () => true,
    }),
  });
  fetchSpy = spyOn(globalThis, "fetch").mockImplementation(
    fakeFetch as unknown as typeof fetch,
  );
};

test("without a DSN nothing starts and errors are only logged", () => {
  startMonitoring();
  expect(Sentry.getClient()).toBeUndefined();

  reportError("SOME_ERROR", new Error("Failed"), "feedback-1");
  expect(logged).toContain("SOME_ERROR");
  expect(logged).toContain("feedback-1");
});

test.each([
  ["text", processTextMessage, "TEXT_ANALYSIS_ERROR"],
  ["video", processVideoMessage, "VIDEO_ANALYSIS_ERROR"],
] as const)(
  "a failed %s analysis is reported once, without personal data",
  async (_name, run, label) => {
    if (!Sentry.getClient()) startTestMonitoring();
    await run(feedback);
    await Sentry.flush();

    expect(sent).toHaveLength(1);
    const event = JSON.parse(sent[0]!)[0][1];
    expect(event.tags).toMatchObject({ log: label, feedbackId: "feedback-1" });
    // The cause comes first: it says why the analysis failed.
    const [cause, error] = event.exception.values;
    expect(cause.value).toBe("HTTP error! status: 401");
    expect(error.value).toBe("Failed to analyze spam");
    expect(JSON.stringify(error.stacktrace.frames)).toContain("analyzeSpam.ts");

    expect(sent[0]).not.toMatch(PERSONAL);
    expect(logged).not.toMatch(PERSONAL);
  },
);

test("extra data and emails are removed", async () => {
  if (!Sentry.getClient()) startTestMonitoring();
  Sentry.withScope((scope) => {
    scope.setUser({ email: feedback.email });
    scope.setExtra("feedback", feedback);
    scope.addBreadcrumb({ message: feedback.answer! });
    reportError("SOME_ERROR", new Error(`Refused ${feedback.email}`));
  });
  await Sentry.flush();

  expect(sent[0]).toContain("Refused [email]");
  expect(sent[0]).not.toMatch(PERSONAL);
});
