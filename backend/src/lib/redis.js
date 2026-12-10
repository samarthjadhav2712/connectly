import Redis from "ioredis";
import { config } from "../config/env.js";
import { logger } from "./logger.js";

// null when REDIS_URL is not set: callers fall back to in-memory behaviour.
export const redis = config.REDIS_URL
    ? new Redis(config.REDIS_URL, {
          // Fail fast instead of hanging requests while Redis is down.
          maxRetriesPerRequest: 2,
      })
    : null;

if (redis) {
    redis.on("error", (err) => logger.warn({ err: err.message }, "Redis error"));
    redis.on("ready", () => logger.info("Redis connected"));
}

export async function connectRedis() {
    if (!redis) {
        logger.warn("REDIS_URL not set: using in-memory cache and rate limits");
        return;
    }
    // The client connects by itself (the rate limiter may already have used it);
    // a ping waits for that connection and fails startup if Redis is unreachable.
    await redis.ping();
}

export const isRedisReady = () => !redis || redis.status === "ready";
