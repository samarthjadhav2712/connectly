#!/usr/bin/env bash
# Points k8s/app/kustomization.yaml at a new image tag for both images.
#   bash scripts/set-image-tag.sh <tag>
set -euo pipefail
cd "$(dirname "$0")/.."
TAG="${1:?usage: set-image-tag.sh <tag>}"
FILE=k8s/app/kustomization.yaml

sed -i -E "s/^(\s*newTag:\s*)\S+(\s*# backend-tag)/\1$TAG\2/" "$FILE"
sed -i -E "s/^(\s*newTag:\s*)\S+(\s*# frontend-tag)/\1$TAG\2/" "$FILE"

grep -q "newTag: $TAG # backend-tag" "$FILE" && grep -q "newTag: $TAG # frontend-tag" "$FILE" \
  || { echo "Failed to update tags in $FILE"; exit 1; }
echo "kustomization.yaml now uses tag $TAG"
