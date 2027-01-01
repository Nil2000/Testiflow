import Redis from "ioredis";

let redis_client: Redis | null = null;

export const getRedisClient = async () => {
  if (redis_client) {
    return redis_client;
  }
  try {
    if (!process.env.REDIS_URL) {
      throw new Error("REDIS_URL must be set");
    }

    redis_client = new Redis(process.env.REDIS_URL);

    console.log("Connected to Redis");
    return redis_client;
  } catch (error) {
    console.error("Error creating Redis client:", error);
    throw error;
  }
};
