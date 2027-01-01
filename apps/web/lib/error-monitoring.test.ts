import { afterAll, beforeAll, beforeEach, expect, test, vi } from "vitest";
import * as Sentry from "@sentry/nextjs";
import { errorMonitoringOptions } from "./error-monitoring";

let sent: string[];

beforeAll(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  Sentry.init({
    ...errorMonitoringOptions,
    // The source lines around an error would include this file's sample data.
    dataCollection: {
      ...errorMonitoringOptions.dataCollection,
      frameContextLines: 0,
    },
    dsn: "https://key@errors.invalid/1",
    // Set on Vercel and in CI, where it would turn on session records.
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
});
beforeEach(() => {
  sent = [];
});
afterAll(async () => {
  await Sentry.close();
  vi.restoreAllMocks();
});

const report = async () => {
  await Sentry.flush();
  expect(sent).toHaveLength(1);
  return { text: sent[0], event: JSON.parse(sent[0])[0][1] };
};

test("a caught and logged error is reported with its stack and label", async () => {
  console.error("SAVE_ERROR", new Error("Connection lost"));

  const { event } = await report();
  const [exception] = event.exception.values;
  expect(exception.value).toBe("Connection lost");
  expect(JSON.stringify(exception.stacktrace.frames)).toContain(
    "error-monitoring.test.ts",
  );
  expect(event.tags.log).toBe("SAVE_ERROR");
});

test("logged values are left out", async () => {
  console.error("SAVE_ERROR", { name: "Ada Visitor" }, "Lovely product");

  const { event, text } = await report();
  expect(event.message).toBe("SAVE_ERROR");
  expect(text).not.toMatch(/Ada Visitor|Lovely product/);
});

test("an Auth.js error is one readable report", async () => {
  console.error("\u001b[31m[auth][error]\u001b[0m CallbackRouteError: Failed");
  console.error("    at signIn (auth.js:1:1)");

  const { event } = await report();
  expect(event.message).toBe("[auth][error] CallbackRouteError: Failed");
});

test("user, request and extra data are left out", async () => {
  Sentry.withScope((scope) => {
    scope.setUser({ email: "ada@example.test", username: "Ada Visitor" });
    scope.setExtra("answer", "Lovely product");
    scope.addBreadcrumb({ message: "Lovely product" });
    scope.setSDKProcessingMetadata({
      normalizedRequest: {
        method: "POST",
        url: "https://app.test/my-space?name=Ada+Visitor",
        query_string: "name=Ada+Visitor",
        headers: { cookie: "session=secret-cookie", "x-name": "Ada Visitor" },
        data: "Lovely product",
      },
    });
    Sentry.captureException(new Error("Failed"));
  });

  const { event, text } = await report();
  expect(event.request).toEqual({
    method: "POST",
    url: "https://app.test/my-space",
  });
  expect(text).not.toMatch(
    /Ada|ada@example|Lovely product|secret-cookie/,
  );
});

test("emails are removed from messages, also in the cause", async () => {
  const cause = new Error("Key (email)=(ada@example.test) already exists");
  console.error("SAVE_ERROR", new Error("No user ada@example.test", { cause }));

  const { text } = await report();
  expect(text).toContain("No user [email]");
  expect(text).toContain("Key (email)=([email]) already exists");
  expect(text).not.toContain("ada@example");
});

test("values in a real Prisma error are removed", async () => {
  const { db } = await import("@repo/db");
  // Fails validation before any connection is made.
  const error = await db.feedback
    .create({
      data: { name: "Ada Visitor", answer: "Lovely product" } as never,
    })
    .catch((reason) => reason);
  expect(error.message).toContain("Lovely product");
  console.error("TEXT_FEEDBACK_SUBMISSION_ERROR", error);

  const { event, text } = await report();
  expect(event.exception.values[0].value).toMatch(
    /Invalid `.*create\(\)` invocation[\s\S]*Argument `\w+` is missing/,
  );
  expect(text).not.toMatch(/Ada Visitor|Lovely product/);
});
