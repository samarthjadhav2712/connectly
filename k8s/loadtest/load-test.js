// k6 load test: each virtual user signs up once, then browses like a real
// user (who am I, recommendations, friends) for a few minutes.
import http from "k6/http";
import { check, sleep } from "k6";

const BASE = __ENV.BASE_URL || "http://backend.connectly.svc:5001";

export const options = {
  stages: [
    { duration: "1m", target: 50 }, // ramp up to 50 users
    { duration: "3m", target: 50 }, // stay there
    { duration: "30s", target: 0 }, // ramp down
  ],
  // The test fails if these goals are missed.
  thresholds: {
    http_req_failed: ["rate<0.01"], // under 1% errors
    http_req_duration: ["p(95)<500"], // 95% of requests under 500 ms
  },
};

// Rate limits are per IP, and every request here comes from one pod.
// Give each virtual user its own (fake) client IP so the test measures
// performance instead of hitting the limiter. The range changes every run,
// so a second run isn't limited by the first one's counters.
// k6 empties the cookie jar at the start of every iteration, so each virtual
// user keeps its own login cookie here and sends it explicitly.
let session = "";

export function setup() {
  return { run: Math.floor(Math.random() * 250) };
}

const params = (data) => ({
  headers: {
    "Content-Type": "application/json",
    "X-Forwarded-For": `10.${data.run}.${Math.floor(__VU / 250)}.${__VU % 250}`,
    ...(session ? { Cookie: `jwt=${session}` } : {}),
  },
});

export default function (data) {
  if (!session) {
    const email = `load-${__VU}-${Date.now()}@test.dev`;
    const res = http.post(`${BASE}/api/auth/signup`, JSON.stringify({ fullName: `Load ${__VU}`, email, password: "secret123" }), params(data));
    check(res, { "signed up": (r) => r.status === 201 });
    session = res.cookies.jwt?.[0]?.value || "";
  }

  check(http.get(`${BASE}/api/auth/me`, params(data)), { "me 200": (r) => r.status === 200 });
  check(http.get(`${BASE}/api/users`, params(data)), { "recommendations 200": (r) => r.status === 200 });
  check(http.get(`${BASE}/api/users/friends`, params(data)), { "friends 200": (r) => r.status === 200 });

  sleep(1.5);
}
