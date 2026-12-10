import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { useTestDatabase, createUser, uniqueEmail } from "./helpers.js";

useTestDatabase();
const app = createApp();

describe("signup", () => {
    it("creates an account, sets the session cookie and never returns the password", async () => {
        const res = await request(app)
            .post("/api/auth/signup")
            .send({ fullName: "Ada", email: uniqueEmail(), password: "secret123" })
            .expect(201);

        expect(res.headers["set-cookie"][0]).toMatch(/^jwt=.*HttpOnly/);
        expect(res.body.user.fullName).toBe("Ada");
        expect(res.body.user).not.toHaveProperty("password");
    });

    it("rejects invalid input with a 400 and a message", async () => {
        const res = await request(app)
            .post("/api/auth/signup")
            .send({ fullName: "Ada", email: "not-an-email", password: "secret123" })
            .expect(400);
        expect(res.body.message).toBe("Invalid email format");

        await request(app).post("/api/auth/signup").send({ fullName: "Ada", email: uniqueEmail(), password: "123" }).expect(400);
    });

    it("rejects a duplicate email", async () => {
        const { credentials } = await createUser(request, app, { onboard: false });
        const res = await request(app).post("/api/auth/signup").send(credentials).expect(400);
        expect(res.body.message).toMatch(/already exists/);
    });
});

describe("login", () => {
    it("logs in with the right password", async () => {
        const { credentials } = await createUser(request, app, { onboard: false });
        const res = await request(app)
            .post("/api/auth/login")
            .send({ email: credentials.email, password: credentials.password })
            .expect(200);
        expect(res.body.user).not.toHaveProperty("password");
    });

    it("gives the same 401 for an unknown email and a wrong password", async () => {
        const { credentials } = await createUser(request, app, { onboard: false });
        const wrongPassword = await request(app)
            .post("/api/auth/login")
            .send({ email: credentials.email, password: "nope-nope" })
            .expect(401);
        const unknownEmail = await request(app)
            .post("/api/auth/login")
            .send({ email: uniqueEmail(), password: "nope-nope" })
            .expect(401);
        expect(wrongPassword.body.message).toBe(unknownEmail.body.message);
    });

    it("rejects NoSQL operator injection", async () => {
        await request(app).post("/api/auth/login").send({ email: { $gt: "" }, password: { $gt: "" } }).expect(400);
    });

    it("rate limits repeated attempts on one account", async () => {
        globalThis.__ENABLE_RATE_LIMIT__ = true;
        try {
            const email = uniqueEmail();
            for (let i = 0; i < 10; i++) {
                await request(app).post("/api/auth/login").send({ email, password: "wrong-pass" }).expect(401);
            }
            const res = await request(app).post("/api/auth/login").send({ email, password: "wrong-pass" }).expect(429);
            expect(res.body.message).toMatch(/Too many login attempts/);
        } finally {
            globalThis.__ENABLE_RATE_LIMIT__ = false;
        }
    });
});

describe("session", () => {
    it("/me returns the user without the password", async () => {
        const { agent } = await createUser(request, app, { onboard: false });
        const res = await agent.get("/api/auth/me").expect(200);
        expect(res.body.user).not.toHaveProperty("password");
    });

    it("returns 401 (not 500) for missing or invalid tokens", async () => {
        await request(app).get("/api/auth/me").expect(401);
        await request(app).get("/api/auth/me").set("Cookie", "jwt=garbage").expect(401);
    });

    it("logout revokes the token even if the cookie is replayed", async () => {
        const { agent, cookie } = await createUser(request, app, { onboard: false });
        await request(app).get("/api/auth/me").set("Cookie", cookie).expect(200);
        await agent.post("/api/auth/logout").expect(200);
        await request(app).get("/api/auth/me").set("Cookie", cookie).expect(401);
    });

    it("validates onboarding fields", async () => {
        const { agent } = await createUser(request, app, { onboard: false });
        const res = await agent.post("/api/auth/onBoarding").send({ fullName: "Ada" }).expect(400);
        expect(res.body.message).toMatch(/required/);
    });
});
