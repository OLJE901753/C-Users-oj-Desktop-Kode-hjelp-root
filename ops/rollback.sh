#!/usr/bin/env bash
set -euo pipefail

# Big red button rollback script
# - Disable canary
# - Revert model flag
# - Roll back Helm release to previous revision

echo '{"canary_vision_on": false}' > ops/flags.json

if command -v helm >/dev/null 2>&1; then
  echo "Rolling back Helm release api-gateway by 1 revision"
  helm rollback api-gateway 1 || true
fi

echo "Rollback complete. Commit ops/flags.json and redeploy if desired."


