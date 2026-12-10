import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { useTestDatabase, createUser } from "./helpers.js";

useTestDatabase();
const app = createApp();

describe("recommendations", () => {
    it("lists other onboarded users without passwords, excluding yourself", async () => {
        const alice = await createUser(request, app, { fullName: "Alice" });
        await createUser(request, app, { fullName: "Bob" });
        await createUser(request, app, { fullName: "NotOnboarded", onboard: false });

        const res = await alice.agent.get("/api/users").expect(200);
        expect(res.body.map((u) => u.fullName)).toEqual(["Bob"]);
        expect(res.body[0]).not.toHaveProperty("password");
        expect(res.body[0]).not.toHaveProperty("friends");
    });

    it("pages with limit and cursor", async () => {
        const alice = await createUser(request, app);
        for (let i = 0; i < 3; i++) await createUser(request, app);

        const page1 = await alice.agent.get("/api/users?limit=2").expect(200);
        expect(page1.body).toHaveLength(2);
        const page2 = await alice.agent.get(`/api/users?limit=2&cursor=${page1.body[1]._id}`).expect(200);
        expect(page2.body).toHaveLength(1);
    });
});

describe("friend requests", () => {
    it("runs the full send -> accept flow", async () => {
        const alice = await createUser(request, app, { fullName: "Alice" });
        const bob = await createUser(request, app, { fullName: "Bob" });

        // Prime Alice's recommendation cache so we can check it is cleared on accept.
        expect((await alice.agent.get("/api/users").expect(200)).body).toHaveLength(1);

        const sent = await alice.agent.post(`/api/users/friend-request/${bob.user._id}`).expect(201);
        await alice.agent.post(`/api/users/friend-request/${bob.user._id}`).expect(400); // duplicate
        await bob.agent.post(`/api/users/friend-request/${alice.user._id}`).expect(400); // reverse duplicate

        const outgoing = await alice.agent.get("/api/users/outgoing-friend-requests").expect(200);
        expect(outgoing.body[0].recipient.fullName).toBe("Bob");

        const incoming = await bob.agent.get("/api/users/friend-requests").expect(200);
        expect(incoming.body.incomingReqs).toHaveLength(1);

        await alice.agent.put(`/api/users/friend-request/${sent.body._id}/accept`).expect(403); // only the recipient
        await bob.agent.put(`/api/users/friend-request/${sent.body._id}/accept`).expect(200);
        await bob.agent.put(`/api/users/friend-request/${sent.body._id}/accept`).expect(400); // already accepted

        const aliceFriends = await alice.agent.get("/api/users/friends").expect(200);
        const bobFriends = await bob.agent.get("/api/users/friends").expect(200);
        expect(aliceFriends.body.map((f) => f.fullName)).toEqual(["Bob"]);
        expect(bobFriends.body.map((f) => f.fullName)).toEqual(["Alice"]);

        // Friends no longer show up as recommendations (cache was invalidated).
        expect((await alice.agent.get("/api/users").expect(200)).body).toHaveLength(0);

        const accepted = await alice.agent.get("/api/users/friend-requests").expect(200);
        expect(accepted.body.acceptedReqs[0].recipient.fullName).toBe("Bob");
    });

    it("rejects invalid ids and requests to yourself", async () => {
        const alice = await createUser(request, app);
        await alice.agent.post("/api/users/friend-request/not-an-id").expect(400);
        await alice.agent.post(`/api/users/friend-request/${alice.user._id}`).expect(400);
        await alice.agent.put("/api/users/friend-request/123/accept").expect(400);
    });

    it("requires authentication", async () => {
        await request(app).get("/api/users").expect(401);
        await request(app).get("/api/users/friends").expect(401);
    });
});

describe("chat", () => {
    it("issues a Stream token for the signed-in user", async () => {
        const alice = await createUser(request, app);
        const res = await alice.agent.get("/api/chat/token").expect(200);
        expect(res.body.token).toBe(`stream-token-${alice.user._id}`);
    });
});
