import IORedis from "ioredis";

const redis = new IORedis(
  process.env.REDIS_URL,
  {
    maxRetriesPerRequest: null,
  }
);

redis.on("connect", () => {
  console.log("[REDIS CONFIG]: REDIS CONNECTED");
});

redis.on("error", (error) => {
  console.error("[REDIS CONFIG]: REDIS ERROR", error);
});

export default redis;