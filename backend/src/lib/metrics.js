import client from "prom-client";

export const register = new client.Registry();
client.collectDefaultMetrics({ register });

export const httpRequestDuration = new client.Histogram({
    name: "http_request_duration_seconds",
    help: "HTTP request duration in seconds",
    labelNames: ["method", "route", "status_code"],
    buckets: [0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
    registers: [register],
});

export const cacheRequests = new client.Counter({
    name: "cache_requests_total",
    help: "Cache lookups by result",
    labelNames: ["result"], // hit | miss
    registers: [register],
});

export const signupsTotal = new client.Counter({
    name: "signups_total",
    help: "Accounts created",
    registers: [register],
});

export const friendRequestsTotal = new client.Counter({
    name: "friend_requests_total",
    help: "Friend request events",
    labelNames: ["event"], // sent | accepted
    registers: [register],
});

// Records duration for every request. The route label uses the matched
// Express pattern (e.g. /api/users/friend-request/:id), never the raw URL,
// so IDs don't explode the number of time series.
export function metricsMiddleware(req, res, next) {
    const end = httpRequestDuration.startTimer();
    res.on("finish", () => {
        const base = res.locals.routeBase ?? "";
        const route = req.route ? `${base}${req.route.path}` : base ? `${base}/*` : "unmatched";
        end({ method: req.method, route, status_code: res.statusCode });
    });
    next();
}

// Express resets req.baseUrl when a request leaves a router, so remember the
// mount path here: app.use("/api/users", routeBase, userRoutes).
export function routeBase(req, res, next) {
    res.locals.routeBase = req.baseUrl;
    next();
}
