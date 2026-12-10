import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        environment: "node",
        setupFiles: ["./tests/setupEnv.js", "./tests/setupMocks.js"],
        // One in-memory MongoDB per test file; files run one after another.
        fileParallelism: false,
        testTimeout: 20_000,
        hookTimeout: 120_000, // first run downloads the MongoDB binary
    },
});
