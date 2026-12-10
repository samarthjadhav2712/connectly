import pino from "pino";
import { config } from "../config/env.js";

export const logger = pino({
    level: config.LOG_LEVEL ?? (config.isTest ? "silent" : config.isProd ? "info" : "debug"),
    // Never write credentials to the logs.
    redact: {
        paths: ["req.headers.cookie", "req.headers.authorization", 'res.headers["set-cookie"]', "password"],
        censor: "[redacted]",
    },
    ...(config.isProd || config.isTest
        ? {}
        : { transport: { target: "pino-pretty", options: { colorize: true, translateTime: "HH:MM:ss" } } }),
});
