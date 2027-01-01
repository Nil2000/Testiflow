import Redis from "ioredis";
import { reportError } from "../monitoring";
import { withRetry } from "../utility/retry";

// The loop keeps retrying, so a long outage would flood the tracker.
const QUEUE_ERROR_REPORT_INTERVAL_MS = 60 * 60 * 1000;

const getRedisClient = () => {
  if (!process.env.REDIS_URL) {
    throw new Error("REDIS_URL must be set");
  }

  const redis = new Redis(process.env.REDIS_URL);
  return redis;
};

type Props = {
  topic: string;
  processMessage: (message: string) => Promise<void>;
};

export const startGettingMessageFromQueue = async ({
  topic,
  processMessage,
}: Props) => {
  const redis = getRedisClient();

  console.log(`Listening to Redis queue: ${topic}`);

  let lastReportedAt = -Infinity;

  while (true) {
    try {
      const result = await withRetry(
        () => redis.blpop(topic, 0),
        { label: `redis blpop (${topic})` }
      );

      if (result) {
        const [queueName, message] = result;
        console.log({
          queue: queueName,
          timestamp: new Date().toISOString(),
        });

        try {
          await processMessage(message);
        } catch (error) {
          reportError("PROCESS_MESSAGE_ERROR", error);
        }
      }
    } catch (error) {
      if (Date.now() - lastReportedAt >= QUEUE_ERROR_REPORT_INTERVAL_MS) {
        lastReportedAt = Date.now();
        reportError("CONSUME_QUEUE_ERROR", error);
      } else {
        console.error("CONSUME_QUEUE_ERROR", error);
      }
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
};
