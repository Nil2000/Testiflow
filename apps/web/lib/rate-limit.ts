import { headers } from "next/headers";
import { getRedisClient } from "@/lib/queue/client";

const REDIS_TIMEOUT_MS = 2000;

async function countRequest(key: string, windowSeconds: number) {
  const redis = await getRedisClient();
  const results = await redis
    .multi()
    .set(key, 0, "EX", windowSeconds, "NX")
    .incr(key)
    .exec();
  return Number(results?.[1]?.[1] ?? 0);
}

/**
 * Limits requests per visitor IP. Allows the request when Redis is missing or
 * down, so an outage doesn't stop customers from submitting testimonials.
 */
export async function isRateLimited(
  name: string,
  limit: number,
  windowSeconds: number,
) {
  if (!process.env.REDIS_URL) return false;

  const forwardedFor = (await headers()).get("x-forwarded-for");
  const ip = forwardedFor?.split(",")[0].trim() || "unknown";

  let timer: NodeJS.Timeout | undefined;
  try {
    const count = await Promise.race([
      countRequest(`rate-limit:${name}:${ip}`, windowSeconds),
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("Redis timed out")),
          REDIS_TIMEOUT_MS,
        );
      }),
    ]);
    return count > limit;
  } catch (error) {
    console.error("RATE_LIMIT_ERROR", error);
    return false;
  } finally {
    clearTimeout(timer);
  }
}
