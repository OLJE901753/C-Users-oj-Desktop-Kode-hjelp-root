#!/usr/bin/env bash
set -euo pipefail

# Create MinIO buckets inside the docker network
docker run --rm --network hitec-dev minio/mc:RELEASE.2024-06-13T22-53-53Z sh -c '
  mc alias set local http://minio:9000 minio minio123 >/dev/null 2>&1 || true
  mc mb -p local/hitec-media || true
  mc mb -p local/thumbnails || true
'

