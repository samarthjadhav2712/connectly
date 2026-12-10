import { StreamChat } from "stream-chat";
import { config } from "../config/env.js";
import { logger } from "./logger.js";

const streamClient = StreamChat.getInstance(config.STREAM_KEY, config.STREAM_SECRET);

// Stream sync is best-effort: a Stream outage must not block sign-up or onboarding.
export async function upsertStreamUser(user) {
    try {
        await streamClient.upsertUsers([
            { id: user._id.toString(), name: user.fullName, image: user.profilePic || "" },
        ]);
    } catch (err) {
        logger.error({ err: err.message, userId: user._id.toString() }, "Stream user upsert failed");
    }
}

export const generateStreamToken = (userId) => streamClient.createToken(userId.toString());
