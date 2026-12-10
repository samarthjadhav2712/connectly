import { beforeAll, afterAll, afterEach } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

export function useTestDatabase() {
    let mongo;
    beforeAll(async () => {
        mongo = await MongoMemoryServer.create();
        const { connectDB } = await import("../src/lib/db.js");
        await connectDB(mongo.getUri());
        await mongoose.connection.syncIndexes();
    });
    afterEach(async () => {
        await Promise.all(Object.values(mongoose.connection.collections).map((c) => c.deleteMany({})));
    });
    afterAll(async () => {
        await mongoose.disconnect();
        await mongo?.stop();
    });
}

let counter = 0;
export const uniqueEmail = () => `user${Date.now()}${counter++}@test.dev`;

// Signs up (and optionally onboards) a user; returns a cookie-carrying agent.
export async function createUser(request, app, { onboard = true, ...overrides } = {}) {
    const agent = request.agent(app);
    const body = { fullName: "Test User", email: uniqueEmail(), password: "secret123", ...overrides };
    const res = await agent.post("/api/auth/signup").send(body).expect(201);
    if (onboard) {
        await agent
            .post("/api/auth/onBoarding")
            .send({
                fullName: body.fullName,
                bio: "Hello",
                nativeLanguage: "english",
                learningLanguage: "spanish",
                location: "Pune",
            })
            .expect(200);
    }
    const cookie = res.headers["set-cookie"][0].split(";")[0];
    return { agent, cookie, user: res.body.user, credentials: body };
}
