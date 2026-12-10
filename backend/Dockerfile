# ---- Connectly backend image ----
# Small Alpine base with the Node version we develop on.
FROM node:22-alpine

ENV NODE_ENV=production
WORKDIR /app

# Install only production dependencies. Copying package files first lets
# Docker reuse this layer when only source code changes.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY src ./src

# Never run as root. Numeric id (1000 = the "node" user) so Kubernetes can verify it.
USER 1000

EXPOSE 5001

# Docker marks the container unhealthy if the liveness endpoint stops answering.
HEALTHCHECK --interval=15s --timeout=3s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||5001)+'/health/live').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "src/server.js"]
