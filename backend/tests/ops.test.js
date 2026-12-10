import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { useTestDatabase } from "./helpers.js";

useTestDatabase();
const app = createApp();

describe("operational endpoints", () => {
    it("reports liveness and readiness", async () => {
        await request(app).get("/health/live").expect(200);
        const ready = await request(app).get("/health/ready").expect(200);
        expect(ready.body.checks).toEqual({ mongo: true, redis: true });
    });

    it("exposes Prometheus metrics labelled by route pattern", async () => {
        await request(app).get("/api/auth/me"); // 401, still recorded
        const res = await request(app).get("/metrics").expect(200);
        expect(res.text).toContain("http_request_duration_seconds");
        expect(res.text).toContain('route="/api/auth/me"');
    });

    it("returns JSON 404s for unknown API routes and 400 for bad JSON", async () => {
        const notFound = await request(app).get("/api/nope").expect(404);
        expect(notFound.body.message).toBe("Not found");
        await request(app).post("/api/auth/login").set("Content-Type", "application/json").send("{bad").expect(400);
    });

    it("sets security headers and a request id", async () => {
        const res = await request(app).get("/api/nope");
        expect(res.headers["x-content-type-options"]).toBe("nosniff");
        expect(res.headers["x-request-id"]).toBeTruthy();
        expect(res.headers["x-powered-by"]).toBeUndefined();
    });
});
