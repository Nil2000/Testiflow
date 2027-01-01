import { expect, mock, test } from "bun:test";
import { HttpError, isRetryableError, withRetry } from "./retry";

test("retries a temporary error until it succeeds", async () => {
  let calls = 0;
  const result = await withRetry(
    async () => {
      calls++;
      if (calls < 3) throw new HttpError("unavailable", 503);
      return "ok";
    },
    { baseDelayMs: 0, maxDelayMs: 0 },
  );

  expect(result).toBe("ok");
  expect(calls).toBe(3);
});

test("does not retry a permanent error", async () => {
  const fn = mock(async () => {
    throw new HttpError("unauthorized", 401);
  });

  await expect(withRetry(fn)).rejects.toThrow("unauthorized");
  expect(fn).toHaveBeenCalledTimes(1);
});

test("gives up after three attempts with the last error", async () => {
  let calls = 0;
  const fn = async () => {
    calls++;
    throw new HttpError(`unavailable ${calls}`, 503);
  };

  await expect(withRetry(fn, { baseDelayMs: 0, maxDelayMs: 0 })).rejects.toThrow(
    "unavailable 3",
  );
  expect(calls).toBe(3);
});

test.each([408, 429, 500, 502, 503, 504])("status %d is retryable", (status) => {
  expect(isRetryableError(new HttpError("failed", status))).toBe(true);
});

test.each([400, 401, 403, 404, 422])("status %d is not retryable", (status) => {
  // The status decides, even when the message sounds temporary.
  expect(isRetryableError(new HttpError("network timeout", status))).toBe(false);
});

test("connection errors are retryable, other errors are not", () => {
  const reset = Object.assign(new Error("read"), { code: "ECONNRESET" });
  expect(isRetryableError(reset)).toBe(true);
  expect(isRetryableError(new Error("fetch failed"))).toBe(true);
  expect(isRetryableError(new Error("Unexpected token"))).toBe(false);
  expect(isRetryableError(undefined)).toBe(false);
});
