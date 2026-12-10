import { HttpError } from "../lib/httpError.js";

export function notFound(req, res) {
    res.status(404).json({ message: "Not found" });
}

// Single place that turns errors into responses. Unknown errors are logged
// with the request id and returned as a generic 500, never with internals.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
    if (err instanceof HttpError) {
        return res.status(err.status).json({ message: err.message });
    }
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ message: "Malformed JSON body" });
    }
    if (err.type === "entity.too.large") {
        return res.status(413).json({ message: "Request body too large" });
    }
    if (err.name === "CastError") {
        return res.status(400).json({ message: "Invalid id" });
    }

    req.log.error({ err }, "Unhandled error");
    res.status(500).json({ message: "Internal server error" });
}
