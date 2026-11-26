#!/usr/bin/env bash
# Local chain for Urim: loads p/hat, r/urim and r/rolecall, funds a throwaway
# relay key (made by dev-key.mts, kept in web/.env.local), serves gnoweb on :8888
# and RPC on :26657. Ctrl-C to stop; state is in memory.
set -euo pipefail
cd "$(dirname "$0")/.."
ADDRS=$(cd web && npx tsx scripts/dev-key.mts)
FUND=()
for a in $ADDRS; do FUND+=(-add-account "$a=100000000000ugnot"); done
LISTEN=${GNODEV_LISTEN:-127.0.0.1}
echo "relay account(s): $ADDRS"
cd gno # the gnowork.toml workspace, so local packages resolve each other
exec gnodev local \
  -chain-id dev \
  -node-rpc-listener "$LISTEN:26657" \
  -web-listener "$LISTEN:8888" \
  -remote gno.land=https://rpc.gno.land:443 \
  "${FUND[@]}" \
  p/hat r/urim r/rolecall "$@"
