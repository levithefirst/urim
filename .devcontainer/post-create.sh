#!/usr/bin/env bash
# Installs the official gno toolchain (gno, gnokey, gnodev) and the web deps.
# --from-source builds the pinned tag so gno finds its standard library.
set -euo pipefail
GNO_VERSION="${GNO_VERSION:-v1.8.0}"
curl --proto '=https' --tlsv1.2 -sSf https://raw.githubusercontent.com/gnolang/gno/master/misc/install.sh \
  | sh -s -- --from-source --version "$GNO_VERSION"
export PATH="$PATH:$HOME/.gno/bin"
gno version || true
(cd web && npm ci)
(cd e2e && npm ci && npx playwright install --with-deps chromium)
echo "Ready. Run: make chain (terminal 1), then make web (terminal 2)."
