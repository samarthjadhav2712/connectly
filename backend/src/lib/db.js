import mongoose from "mongoose";
import { config } from "../config/env.js";
import { logger } from "./logger.js";

export async function connectDB(url = config.MONGO_URL) {
    const conn = await mongoose.connect(url, {
        maxPoolSize: 20,
        serverSelectionTimeoutMS: 10_000,
    });
    logger.info({ host: conn.connection.host }, "MongoDB connected");
    return conn;
}

export const isDbReady = () => mongoose.connection.readyState === 1;
