#!/usr/bin/env bash
# For CI: a fresh gnodev chain plus the built web app, both in the foreground
# process group so Playwright can stop them.
set -euo pipefail
cd "$(dirname "$0")/.."
scripts/gnodev.sh > gnodev.log 2>&1 &
for i in $(seq 1 90); do curl -sf http://127.0.0.1:26657/status >/dev/null && break; sleep 2; done
cd web && exec npx next start -p 3000
