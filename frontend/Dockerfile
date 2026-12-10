# ---- Stage 1: build the React app ----
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Vite bakes VITE_* values into the JavaScript at build time. VITE_STREAM_KEY
# comes from frontend/.env (it's the public Stream key; the secret stays on the backend).
# The API lives on the same host under /api (nginx or the ingress routes it).
ENV VITE_API_URL=/api
RUN npm run build

# ---- Stage 2: serve the static files with nginx ----
# The "unprivileged" image runs as a non-root user and listens on 8080.
FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
