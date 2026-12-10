#!/usr/bin/env bash
# Creates (or updates) the Kubernetes Secrets from backend/.env.
# Secrets are never committed to Git, so run this once per cluster:
#   bash scripts/k8s-secrets.sh
set -euo pipefail
cd "$(dirname "$0")/.."

ENV_FILE=backend/.env
[ -f "$ENV_FILE" ] || { echo "Missing $ENV_FILE"; exit 1; }

# Read KEY from the .env file (tolerates "KEY = value" spacing and quotes).
get() { grep -E "^\s*$1\s*=" "$ENV_FILE" | tail -1 | sed -E "s/^\s*$1\s*=\s*//; s/^[\"']//; s/[\"']\s*$//; s/\r$//"; }

kubectl create namespace connectly --dry-run=client -o yaml | kubectl apply -f -
kubectl create namespace monitoring --dry-run=client -o yaml | kubectl apply -f -

# App secrets. To use MongoDB Atlas instead of the in-cluster database,
# add:  --from-literal=MONGO_URL="$(get MONGO_URL)"
kubectl -n connectly create secret generic connectly-secrets \
  --from-literal=JWT_SECRET="$(get JWT_SECRET)" \
  --from-literal=STREAM_KEY="$(get STREAM_KEY)" \
  --from-literal=STREAM_SECRET="$(get STREAM_SECRET)" \
  --dry-run=client -o yaml | kubectl apply -f -

# Grafana admin login. Reuses the existing password if the secret is already there.
if ! kubectl -n monitoring get secret grafana-admin >/dev/null 2>&1; then
  PASS=$(head -c 48 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | cut -c1-20)
  kubectl -n monitoring create secret generic grafana-admin \
    --from-literal=admin-user=admin --from-literal=admin-password="$PASS"
  echo "Grafana login: admin / $PASS   (saved in the grafana-admin secret)"
fi

echo "Secrets are in place."
