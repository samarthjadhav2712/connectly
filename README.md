# Connectly

**A language-exchange social app with real-time chat and video calls, built and operated like a production system.**

Users sign up, choose the language they speak and the one they're learning, get matched with practice partners, send friend requests, and then chat and video-call in real time.

The project goes beyond the app itself: a hardened, observable backend, containerised with Docker, running on Kubernetes with autoscaling and zero-downtime deploys, delivered through GitHub Actions and ArgoCD (GitOps), and monitored with Prometheus and Grafana. The whole platform runs locally, with no cloud provider.

**Live demo:** https://connectly-flax.vercel.app (frontend on Vercel, API on Render)

---

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [High-level architecture](#high-level-architecture)
- [How it works](#how-it-works)
- [Backend engineering](#backend-engineering)
- [Infrastructure and DevOps](#infrastructure-and-devops)
- [Results](#results)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [API](#api)
- [Project structure](#project-structure)
- [Roadmap](#roadmap)
- [License](#license)

---

## Features

- **Accounts:** sign up, log in and log out, with sessions in a secure httpOnly cookie. Logging out really revokes the session.
- **Onboarding:** profile with bio, location, avatar, native language and learning language.
- **Partner discovery:** recommended learners, paginated, excluding you and your friends.
- **Friend system:** send, receive and accept requests, with notifications.
- **Real-time chat:** 1-to-1 messaging with typing indicators and read receipts (Stream Chat).
- **Video calls:** start a call from any chat (Stream Video, WebRTC).
- **Themes:** several light and dark themes, remembered between visits.

## Tech stack

| Layer | Technologies |
|-------|--------------|
| **Frontend** | React 19, Vite, React Router 7, TanStack React Query, Zustand, Tailwind CSS + daisyUI, Framer Motion, Axios |
| **Real-time** | Stream Chat React, Stream Video React SDK |
| **Backend** | Node.js 22, Express 4 (ES modules), Mongoose 8 |
| **Data** | MongoDB 7, Redis 7 (ioredis) |
| **Security** | JWT (httpOnly cookie), bcrypt, helmet, CORS allow-list, zod validation, express-rate-limit + Redis store |
| **Observability** | pino structured logs, prom-client metrics, Prometheus, Grafana, MongoDB and Redis exporters |
| **Testing** | Vitest, Supertest, mongodb-memory-server, k6 load testing |
| **Delivery** | Docker, Docker Compose, Kubernetes (minikube), Kustomize, ingress-nginx, GitHub Actions, ArgoCD |
| **Hosting (demo)** | Vercel (frontend), Render (API), MongoDB Atlas |

---

## High-level architecture

```
                   ┌────────────────────── Stream (SaaS) ───────────────────────┐
                   │  Chat (WebSocket)                  Video (WebRTC / SFU)     │
                   └──────────▲─────────────────────────────────▲───────────────┘
                              │ messages, presence               │ audio / video
                              │ (client token from our API)      │
  ┌──────────┐          ┌─────┴─────────────────────────────────┴─────┐
  │ Browser  │ ───────► │ React SPA (nginx)                           │
  └────┬─────┘          └─────────────────────────────────────────────┘
       │ /api/*  (httpOnly jwt cookie)
       ▼
┌──────────────────────────── Kubernetes cluster ─────────────────────────────┐
│                                                                              │
│  Ingress (nginx) ── /api ──► backend Service ──► backend pods (2–5, HPA)     │
│        │                                          │               │          │
│        └──── / ────► frontend Service ──► frontend pods (2)       │          │
│                                                   ▼               ▼          │
│                                          MongoDB StatefulSet   Redis          │
│                                          (persistent volume)   (cache, rate  │
│                                          + nightly backups      limits,      │
│                                                                 revocations)  │
│                                                                              │
│  monitoring ─ Prometheus ──scrapes──► /metrics, exporters, cAdvisor          │
│               Grafana ──queries──► Prometheus  (dashboard + 7 alert rules)   │
│                                                                              │
│  argocd ───── ArgoCD ──watches──► GitHub (k8s/) ──syncs──► cluster           │
└──────────────────────────────────────────────────────────────────────────────┘

 Delivery:  git push ─► GitHub Actions (test, lint, build, image tag = commit SHA)
                     ─► commits the new tag to k8s/ ─► ArgoCD rolls it out
```

### Components

| Component | Responsibility | State |
|-----------|----------------|-------|
| React SPA | UI, routing, server-state caching; talks to Stream directly for chat and video | none |
| nginx | Serves the static build, SPA fallback, long-term caching of hashed assets | none |
| Ingress | Single entry point: `/api` → backend, `/` → frontend | none |
| Backend API | Auth, profiles, matching, friend requests, Stream user sync and tokens, health, metrics | **stateless** |
| MongoDB | Source of truth: users and friend requests | persistent |
| Redis | Shared cache, rate-limit counters, revoked tokens | disposable |
| Stream | Message storage and delivery, video infrastructure | external |
| Prometheus / Grafana | Metrics, dashboards, alerting | persistent |
| ArgoCD | Keeps the cluster identical to Git | — |

### Key design decisions

1. **Stateless API.** Sessions are signed JWTs, and shared state lives in Redis. Any pod serves any request, which enables horizontal autoscaling and rolling updates.
2. **Buy, don't build, real-time.** Stream handles WebSockets, message fan-out and WebRTC media. The backend only syncs users and signs tokens, so the Stream secret never reaches the browser.
3. **Same-origin API.** The frontend and API share one host (`/` and `/api`), so cookies stay first-party (`SameSite=Lax`) with no CORS preflights.
4. **Graceful degradation.** If Redis fails, the cache falls back to the database and rate limiting fails open. Redis improves speed and consistency but is never a single point of failure.
5. **GitOps.** Git is the single source of truth. A deploy is a commit, and a rollback is `git revert`.

---

## How it works

### Data model

```
User                                      FriendRequest
  fullName, email (unique), password        sender    → User
  (bcrypt), bio, profilePic, location,      recipient → User
  nativeLanguage, learningLanguage,         status: pending | accepted
  isOnBoarded, friends: [User]              unique(sender, recipient)
  index: isOnBoarded                        index: (recipient, status), (sender, status)
```

Friendship is stored on both users, so reading a friends list is one lookup with no join.

### Request pipeline

```
health/metrics → request logging (request ID) → metrics timer → helmet → CORS → gzip
→ JSON body (20 kb max) → cookies → global rate limit → route rate limit
→ zod validation → auth → controller → central error handler
```

### Authentication

```
cookie "jwt" → verify signature → not in Redis revoked list? → load user (Redis 60 s cache → MongoDB) → req.user
```

- **Login** returns one generic error for an unknown email and a wrong password, so attackers can't find out which emails have accounts.
- **Logout** stores the token's SHA-256 hash in Redis, with a TTL equal to the token's remaining lifetime, so a copied token stops working immediately.

### Accepting a friend request (idempotent, no transactions)

1. The caller must be the recipient, and the request must still be pending.
2. One `bulkWrite` adds each user to the other's friends with `$addToSet`, which never creates duplicates.
3. The status is set to accepted, only if it's still pending.
4. Both users' cached data is deleted.

A crash between the steps leaves a request that can safely be accepted again.

### Chat and video

The browser asks `GET /api/chat/token`, connects to Stream with that token, and opens the channel `sorted(userA, userB).join("-")`, so both people always land in the same conversation. Video calls reuse the channel ID as the call ID.

---

## Backend engineering

| Area | What was done |
|------|---------------|
| **Validation** | zod schemas for every body and ID parameter (also blocks NoSQL operator injection). Environment validated at start-up: the app fails fast if a setting is missing |
| **Security** | bcrypt hashing, httpOnly + SameSite cookies, token revocation, helmet headers, CORS allow-list, 20 kb body limit, password stripped from every response, log redaction, non-root containers |
| **Rate limiting** | Redis-backed, shared across pods: login 10/15 min (IP + email), sign-up 5/h, friend requests 30/h per user, API 600/15 min per IP |
| **Performance** | 5 targeted indexes, cursor pagination, `.lean()` with field projections, parallel queries, `bulkWrite`, connection pooling, gzip, immutable asset caching |
| **Caching** | Cache-aside in Redis with TTLs (auth user 60 s, recommendations 60 s, friends 5 min), explicit invalidation on change, in-memory fallback |
| **Reliability** | Central error handling, liveness and readiness probes, graceful shutdown, best-effort calls to external services, race-safe writes using unique indexes |
| **Observability** | pino JSON logs with request IDs; Prometheus metrics: latency histogram by route pattern, cache hits, sign-ups, friend requests |
| **Testing** | 21 integration tests against a real in-memory MongoDB |

## Infrastructure and DevOps

| Area | Implementation |
|------|----------------|
| **Containers** | Small Alpine backend image running as a non-root user with a health check; multi-stage frontend build into unprivileged nginx; Docker Compose for the full stack |
| **Kubernetes** | Kustomize (no Helm). MongoDB StatefulSet with a persistent volume, Deployments, HPA (2–5 pods at 70% CPU), PodDisruptionBudget, ConfigMap and Secret, ingress-nginx, resource requests and limits |
| **Zero-downtime deploys** | `maxUnavailable: 0`, readiness gating, `preStop` delay and graceful shutdown |
| **CI** | GitHub Actions: backend tests, frontend lint and build on every PR and push |
| **CD** | On `main`: images tagged with the commit SHA and built into the cluster; the tag is committed to `k8s/`; ArgoCD syncs with auto-prune and self-heal |
| **Monitoring** | Prometheus with Kubernetes service discovery, MongoDB and Redis exporters, cAdvisor; a provisioned Grafana dashboard; 7 alert rules (backend/Mongo/Redis down, error rate, latency, rate-limit spikes, memory pressure) |
| **Operations** | Nightly `mongodump` CronJob with 7-day retention, a tested restore procedure, a k6 load-test Job, and a runbook |

## Results

| Check | Result |
|-------|--------|
| Integration tests | 21 / 21 passing |
| Load test (k6, 50 virtual users, 4.5 min) | 22,454 requests, **0% errors**, **p95 6 ms** |
| Autoscaling under load | backend scaled **2 → 5 pods** |
| Rollout under traffic | 117 requests during a full rollout, **0 failed** |
| Backup restore | 151 / 151 users restored |

---

## Getting started

Prerequisites: Node.js 22, plus Docker Desktop for the container setups, and minikube and kubectl for Kubernetes. You also need Stream API keys (free at getstream.io) and a MongoDB, either local or Atlas.

```bash
git clone https://github.com/samarthjadhav2712/connectly.git
cd connectly
cp backend/.env.example backend/.env      # fill in MONGO_URL, JWT_SECRET, STREAM_KEY, STREAM_SECRET
```

### Option 1: local development

```bash
cd backend && npm install && npm run dev      # API on http://localhost:5001
cd frontend && npm install && npm run dev     # app on http://localhost:5173
```

### Option 2: Docker Compose

```bash
docker compose up --build -d                  # http://localhost:8080
```

### Option 3: Kubernetes (minikube)

```bash
minikube start --driver=docker --cpus=4 --memory=5000 --addons=ingress,metrics-server
bash scripts/k8s-secrets.sh                   # Secrets from backend/.env
bash scripts/build-images.sh                  # build images inside minikube
kubectl apply -k k8s/app && kubectl apply -k k8s/monitoring
minikube tunnel                               # http://localhost
```

### Option 4: GitOps with ArgoCD

```bash
kubectl create namespace argocd
kubectl apply -n argocd --server-side --force-conflicts \
  -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
kubectl apply -f k8s/argocd/applications.yaml # ArgoCD now deploys from Git
```

### Tests

```bash
cd backend && npm test
cd frontend && npm run lint && npm run build
```

### Monitoring, load test and backups (Kubernetes)

```bash
kubectl -n monitoring port-forward svc/grafana 3000:3000        # Grafana → http://localhost:3000
kubectl -n monitoring port-forward svc/prometheus 9090:9090     # Prometheus → http://localhost:9090
kubectl apply -k k8s/loadtest                                   # k6 load test
kubectl -n connectly create job --from=cronjob/mongo-backup backup-now   # backup now
```

## Configuration

Backend settings (`backend/.env`, see [backend/.env.example](backend/.env.example)):

| Variable | Required | Description |
|----------|:--------:|-------------|
| `MONGO_URL` | ✔ | MongoDB connection string |
| `JWT_SECRET` | ✔ | Secret used to sign session tokens |
| `STREAM_KEY`, `STREAM_SECRET` | ✔ | Stream API credentials |
| `FRONTEND_URL` | | Allowed origins, comma-separated (default `http://localhost:5173`) |
| `NODE_ENV` | | `development`, `production` or `test` |
| `PORT` | | Default `5001` |
| `REDIS_URL` | | Enables the shared cache and rate limits (in-memory without it) |
| `COOKIE_SECURE`, `COOKIE_SAMESITE` | | Override cookie flags (production default: `Secure`, `SameSite=None`) |
| `TRUST_PROXY` | | Number of proxies in front of the API (default `1`) |
| `METRICS_TOKEN` | | Protects `/metrics` with a bearer token |
| `LOG_LEVEL` | | pino log level |

The frontend needs `VITE_STREAM_KEY`. `VITE_API_URL` is optional: it defaults to `/api`.

## API

All routes are under `/api`. 🔒 means a session cookie is required.

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/auth/signup` | Create an account |
| POST | `/auth/login` | Log in |
| POST | `/auth/logout` | Log out and revoke the session |
| POST | `/auth/onboarding` 🔒 | Complete the profile |
| GET | `/auth/me` 🔒 | Current user |
| GET | `/users?limit=&cursor=` 🔒 | Recommended partners (cursor pagination) |
| GET | `/users/friends` 🔒 | Friends list |
| POST | `/users/friend-request/:id` 🔒 | Send a friend request |
| PUT | `/users/friend-request/:id/accept` 🔒 | Accept a friend request |
| GET | `/users/friend-requests` 🔒 | Incoming and accepted requests |
| GET | `/users/outgoing-friend-requests` 🔒 | Pending sent requests |
| GET | `/chat/token` 🔒 | Stream client token |

Operational endpoints: `GET /health/live`, `GET /health/ready`, `GET /metrics`.

## Project structure

```
backend/              Express API: src/{config,routes,controllers,middleware,models,lib}, tests/, Dockerfile
frontend/             React app: src/{pages,components,hooks,lib,store}, Dockerfile, nginx.conf, vercel.json
docker-compose.yml    full stack with Docker
k8s/app/              app manifests (synced by ArgoCD)
k8s/monitoring/       Prometheus + Grafana (synced by ArgoCD)
k8s/argocd/           ArgoCD Applications
k8s/loadtest/         k6 load-test Job
k8s/ops/              restore tooling
scripts/              secrets, image build, image tag
.github/workflows/    CI/CD pipeline
```

## Roadmap

- MongoDB replica set and Redis Sentinel for high availability
- Alertmanager notifications (Slack or email)
- Centralised logs (Loki) and distributed tracing (OpenTelemetry)
- Sealed Secrets or External Secrets for secret management
- Container registry with image scanning (Trivy) in CI
- TLS with cert-manager; refresh-token rotation
- Frontend unit and end-to-end tests (React Testing Library, Playwright)

## License

Released under the [MIT License](LICENSE).
