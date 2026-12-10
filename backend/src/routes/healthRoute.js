import express from "express";
import { isDbReady } from "../lib/db.js";
import { isRedisReady } from "../lib/redis.js";
import { register } from "../lib/metrics.js";
import { config } from "../config/env.js";

const router = express.Router();

// Liveness: the process is up. Kubernetes restarts the pod if this fails.
router.get("/health/live", (req, res) => res.status(200).json({ status: "ok" }));

// Readiness: dependencies are reachable. Kubernetes stops routing traffic if this fails.
router.get("/health/ready", (req, res) => {
    const checks = { mongo: isDbReady(), redis: isRedisReady() };
    const ok = Object.values(checks).every(Boolean);
    res.status(ok ? 200 : 503).json({ status: ok ? "ok" : "unavailable", checks });
});

// Prometheus scrape endpoint. Set METRICS_TOKEN to require "Authorization: Bearer <token>".
router.get("/metrics", async (req, res) => {
    if (config.METRICS_TOKEN && req.get("authorization") !== `Bearer ${config.METRICS_TOKEN}`) {
        return res.status(401).end();
    }
    res.set("Content-Type", register.contentType);
    res.send(await register.metrics());
});

export default router;
