import { generateStreamToken } from "../lib/stream.js";

export function getStreamToken(req, res) {
    res.status(200).json({ token: generateStreamToken(req.user.id) });
}
