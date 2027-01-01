import { expect, mock, test } from "bun:test";
import { HttpError, withRetry } from "./retry";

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
