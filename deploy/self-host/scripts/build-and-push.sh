#!/usr/bin/env bash
set -euo pipefail

# Usage:
#   IMAGE=ghcr.io/your-org/iwelabi-ai-activepieces:2026-03-01 ./deploy/self-host/scripts/build-and-push.sh

if [[ -z "${IMAGE:-}" ]]; then
  echo "IMAGE is required. Example: IMAGE=ghcr.io/your-org/iwelabi-ai-activepieces:latest $0"
  exit 1
fi

echo "Building image: ${IMAGE}"
docker build -t "${IMAGE}" .

echo "Pushing image: ${IMAGE}"
docker push "${IMAGE}"

echo "Done. Update AP_IMAGE in deploy/self-host/.env.prod"
