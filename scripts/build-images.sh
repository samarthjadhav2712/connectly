#!/usr/bin/env bash
# Builds both images directly inside minikube (no registry needed).
#   bash scripts/build-images.sh            -> tag "dev"
#   bash scripts/build-images.sh <tag>      -> custom tag (CI uses the commit SHA)
set -euo pipefail
cd "$(dirname "$0")/.."
TAG="${1:-dev}"

minikube image build -t "connectly-backend:$TAG" backend
minikube image build -t "connectly-frontend:$TAG" frontend
echo "Built connectly-backend:$TAG and connectly-frontend:$TAG inside minikube"
