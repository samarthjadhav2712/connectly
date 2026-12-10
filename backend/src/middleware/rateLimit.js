import { rateLimit, ipKeyGenerator } from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import { redis } from "../lib/redis.js";
import { config } from "../config/env.js";

// Counters live in Redis when available so limits hold across replicas;
// otherwise each process keeps its own in-memory counters.
const store = (prefix) =>
    redis
        ? new RedisStore({ prefix: `rl:${prefix}:`, sendCommand: (cmd, ...args) => redis.call(cmd, ...args) })
        : undefined;

const limiter = ({ name, windowMs, limit, message, keyGenerator }) =>
    rateLimit({
        windowMs,
        limit,
        standardHeaders: "draft-8",
        legacyHeaders: false,
        message: { message },
        keyGenerator,
        store: store(name),
        // If Redis is unreachable, let traffic through rather than take the API down.
        passOnStoreError: true,
        skip: () => config.isTest && !globalThis.__ENABLE_RATE_LIMIT__,
    });

const minutes = (n) => n * 60 * 1000;

// Per IP + email, so one attacker can't lock out everyone behind a shared IP
// and can't brute-force one account from one IP.
export const loginLimiter = limiter({
    name: "login",
    windowMs: minutes(15),
    limit: 10,
    message: "Too many login attempts. Please try again in 15 minutes.",
    keyGenerator: (req) => `${ipKeyGenerator(req.ip)}:${String(req.body?.email ?? "").toLowerCase()}`,
});

export const signupLimiter = limiter({
    name: "signup",
    windowMs: minutes(60),
    limit: 5,
    message: "Too many accounts created from this network. Please try again later.",
});

// Signed-in routes: keyed per user (falls back to IP).
const userKey = (req) => (req.user ? `u:${req.user.id}` : ipKeyGenerator(req.ip));

export const friendRequestLimiter = limiter({
    name: "friend-req",
    windowMs: minutes(60),
    limit: 30,
    message: "You're sending friend requests too quickly. Please slow down.",
    keyGenerator: userKey,
});

export const apiLimiter = limiter({
    name: "api",
    windowMs: minutes(15),
    limit: 600,
    message: "Too many requests. Please try again shortly.",
});
