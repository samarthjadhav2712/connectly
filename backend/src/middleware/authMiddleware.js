import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import User from "../models/user.js";
import { config } from "../config/env.js";
import { HttpError, asyncHandler } from "../lib/httpError.js";
import { cached, cacheGet, cacheSet, keys } from "../lib/cache.js";

const AUTH_USER_TTL = 60; // seconds; cleared explicitly whenever the user changes

const tokenHash = (token) => crypto.createHash("sha256").update(token).digest("hex");

export const isTokenRevoked = async (token) => (await cacheGet(keys.revokedToken(tokenHash(token)))) !== null;

// Logout: remember the token until it would have expired anyway.
export async function revokeToken(token) {
    const decoded = jwt.decode(token);
    const ttl = decoded?.exp ? decoded.exp - Math.floor(Date.now() / 1000) : 0;
    if (ttl > 0) await cacheSet(keys.revokedToken(tokenHash(token)), 1, ttl);
}

// The user document attached to req.user, without the password.
// Cached briefly because every authenticated request needs it.
export const loadAuthUser = (userId) =>
    cached(keys.authUser(userId), AUTH_USER_TTL, () => User.findById(userId).select("-password").lean());

export const protectedRoute = asyncHandler(async (req, res, next) => {
    const token = req.cookies?.jwt;
    if (!token) throw new HttpError(401, "Unauthorized - No token provided");

    let decoded;
    try {
        decoded = jwt.verify(token, config.JWT_SECRET);
    } catch {
        // Expired, tampered or malformed: a client problem, not a server error.
        throw new HttpError(401, "Unauthorized - Invalid token");
    }

    if (await isTokenRevoked(token)) throw new HttpError(401, "Unauthorized - Session ended");

    const user = await loadAuthUser(decoded.userId);
    if (!user) throw new HttpError(401, "Unauthorized - User not found");

    req.user = { ...user, id: String(user._id) };
    next();
});
