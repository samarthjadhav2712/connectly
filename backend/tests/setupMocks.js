import { vi } from "vitest";

// Stream is an external service: replace it with stubs in every test.
vi.mock("../src/lib/stream.js", () => ({
    upsertStreamUser: vi.fn(async () => {}),
    generateStreamToken: vi.fn((id) => `stream-token-${id}`),
}));
