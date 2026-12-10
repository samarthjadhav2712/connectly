// Thrown from controllers for expected failures; the error handler turns it
// into `{ message }` with the given status.
export class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

// Express 4 doesn't catch rejected promises: forward them to the error handler.
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
