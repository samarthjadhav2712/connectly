import mongoose from "mongoose";
import { config } from "./config/env.js";
import { logger } from "./lib/logger.js";
import { connectDB } from "./lib/db.js";
import { connectRedis, redis } from "./lib/redis.js";
import { createApp } from "./app.js";

async function start() {
    // Connect dependencies before accepting traffic.
    await connectDB();
    await connectRedis();

    const server = createApp().listen(config.PORT, () => logger.info(`Server is running on port ${config.PORT}`));

    // Graceful shutdown (Ctrl+C, docker stop, Kubernetes pod termination):
    // stop accepting connections, let in-flight requests finish, then close
    // the database and Redis connections.
    let shuttingDown = false;
    const shutdown = (signal) => {
        if (shuttingDown) return;
        shuttingDown = true;
        logger.info({ signal }, "Shutting down");
        setTimeout(() => process.exit(1), 10_000).unref(); // hard stop if something hangs
        server.close(async () => {
            await mongoose.connection.close().catch(() => {});
            await redis?.quit().catch(() => {});
            process.exit(0);
        });
    };
    process.on("SIGTERM", shutdown);
    process.on("SIGINT", shutdown);
}

start().catch((err) => {
    logger.fatal({ err }, "Failed to start");
    process.exit(1);
});
