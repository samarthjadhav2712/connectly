import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import { pinoHttp } from "pino-http";

import { config } from "./config/env.js";
import { logger } from "./lib/logger.js";
import { metricsMiddleware, routeBase } from "./lib/metrics.js";
import { apiLimiter } from "./middleware/rateLimit.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import authRoutes from "./routes/authRoute.js";
import userRoutes from "./routes/userRoute.js";
import chatRoutes from "./routes/chatRoute.js";
import healthRoutes from "./routes/healthRoute.js";

const localOrigin = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

export function createApp() {
    const app = express();

    app.set("trust proxy", config.TRUST_PROXY);
    app.disable("x-powered-by");

    // Health checks and scrapes come first: no logging noise, no rate limits.
    app.use(healthRoutes);

    app.use(
        pinoHttp({
            logger,
            // Reuse an upstream request id (from a proxy/ingress) or make one.
            genReqId: (req, res) => {
                const id = req.headers["x-request-id"] || crypto.randomUUID();
                res.setHeader("x-request-id", id);
                return id;
            },
            // One compact line per request instead of full header dumps.
            serializers: {
                req: (req) => ({ id: req.id, method: req.method, url: req.url }),
                res: (res) => ({ statusCode: res.statusCode }),
            },
            customLogLevel: (req, res, err) => (err || res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info"),
        })
    );
    app.use(metricsMiddleware);

    // CSP is off because, in production, this server also serves the SPA,
    // which loads fonts, avatars, flags and Stream from other origins.
    app.use(helmet({ contentSecurityPolicy: false }));
    app.use(
        cors({
            origin: (origin, callback) => {
                const allowed =
                    !origin || config.allowedOrigins.includes(origin) || (!config.isProd && localOrigin.test(origin));
                if (!allowed) logger.warn({ origin }, "CORS blocked request");
                callback(null, allowed);
            },
            credentials: true,
        })
    );
    app.use(compression());
    app.use(express.json({ limit: "20kb" }));
    app.use(cookieParser());

    app.use("/api", apiLimiter);
    app.use("/api/auth", routeBase, authRoutes);
    app.use("/api/users", routeBase, userRoutes);
    app.use("/api/chat", routeBase, chatRoutes);
    app.use("/api", notFound);

    // Single-server deploys serve the built SPA from here. In Docker/Kubernetes
    // the frontend has its own nginx container, so dist doesn't exist and this is skipped.
    const dist = path.resolve("../frontend/dist");
    if (config.isProd && fs.existsSync(dist)) {
        app.use(
            express.static(dist, {
                index: false,
                // Vite's hashed /assets/* files never change; everything else must revalidate.
                setHeaders: (res, filePath) => {
                    if (filePath.includes(`${path.sep}assets${path.sep}`)) {
                        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
                    }
                },
            })
        );
        app.get("*", (req, res) => res.sendFile(path.join(dist, "index.html")));
    }

    app.use(errorHandler);
    return app;
}
