import { redis } from "./redis.js";
import { logger } from "./logger.js";
import { cacheRequests } from "./metrics.js";

// Small JSON cache over Redis, with an in-memory fallback when Redis isn't
// configured. Cache errors never fail a request: they behave as a miss.

const memory = new Map(); // key -> { value, expiresAt }

export const keys = {
    authUser: (id) => `user:${id}`,
    friends: (id) => `friends:${id}`,
    recommendations: (id) => `recs:${id}`,
    revokedToken: (hash) => `revoked:${hash}`,
};

export async function cacheGet(key) {
    try {
        let raw;
        if (redis) {
            raw = await redis.get(key);
        } else {
            const entry = memory.get(key);
            if (entry && entry.expiresAt > Date.now()) raw = entry.value;
            else if (entry) memory.delete(key);
        }
        cacheRequests.inc({ result: raw == null ? "miss" : "hit" });
        return raw == null ? null : JSON.parse(raw);
    } catch (err) {
        logger.warn({ err: err.message, key }, "cache get failed");
        return null;
    }
}

export async function cacheSet(key, value, ttlSeconds) {
    try {
        const raw = JSON.stringify(value);
        if (redis) await redis.set(key, raw, "EX", ttlSeconds);
        else memory.set(key, { value: raw, expiresAt: Date.now() + ttlSeconds * 1000 });
    } catch (err) {
        logger.warn({ err: err.message, key }, "cache set failed");
    }
}

export async function cacheDel(...keyList) {
    if (keyList.length === 0) return;
    try {
        if (redis) await redis.del(...keyList);
        else keyList.forEach((k) => memory.delete(k));
    } catch (err) {
        logger.warn({ err: err.message }, "cache delete failed");
    }
}

// Read-through helper: return the cached value, or compute, store and return it.
export async function cached(key, ttlSeconds, compute) {
    const hit = await cacheGet(key);
    if (hit !== null) return hit;
    const value = await compute();
    if (value != null) await cacheSet(key, value, ttlSeconds);
    return value;
}
