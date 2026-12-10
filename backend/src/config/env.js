import "dotenv/config";
import { z } from "zod";

// Validated once at startup: a missing or malformed setting stops the
// process immediately instead of failing on the first request.
const schema = z.object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    PORT: z.coerce.number().int().positive().default(5001),
    MONGO_URL: z.string().min(1, "MONGO_URL is required"),
    JWT_SECRET: z.string().min(1, "JWT_SECRET is required"),
    STREAM_KEY: z.string().min(1, "STREAM_KEY is required"),
    STREAM_SECRET: z.string().min(1, "STREAM_SECRET is required"),
    FRONTEND_URL: z.string().default("http://localhost:5173"),
    // Optional: without it the app falls back to in-process memory
    // (fine for a single instance, not for several replicas).
    REDIS_URL: z.string().optional(),
    LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).optional(),
    // Optional bearer token protecting /metrics.
    METRICS_TOKEN: z.string().optional(),
    // How many proxies sit in front of the app, so req.ip is the real client IP
    // (used by rate limiting). 1 = one proxy (ingress, nginx, Render).
    // Vercel rewrite in front of Render = 2.
    TRUST_PROXY: z.coerce.number().int().min(0).default(1),
    // Cookie settings. Defaults: production = Secure + SameSite=None (frontend on
    // another domain over HTTPS); otherwise SameSite=Strict, not Secure.
    // Local Docker/Kubernetes over plain http on one host: COOKIE_SECURE=false, COOKIE_SAMESITE=lax.
    COOKIE_SECURE: z.enum(["true", "false"]).optional(),
    COOKIE_SAMESITE: z.enum(["strict", "lax", "none"]).optional(),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
    console.error("Invalid environment configuration:");
    for (const issue of parsed.error.issues) {
        console.error(`  - ${issue.path.join(".")}: ${issue.message}`);
    }
    process.exit(1);
}

const env = parsed.data;

export const config = {
    ...env,
    isProd: env.NODE_ENV === "production",
    isTest: env.NODE_ENV === "test",
    cookieSecure: env.COOKIE_SECURE ? env.COOKIE_SECURE === "true" : env.NODE_ENV === "production",
    cookieSameSite: env.COOKIE_SAMESITE ?? (env.NODE_ENV === "production" ? "none" : "strict"),
    allowedOrigins: env.FRONTEND_URL.split(",").map((o) => o.trim()).filter(Boolean),
};
