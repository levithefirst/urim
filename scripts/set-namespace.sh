#!/usr/bin/env bash
# Rewrites the package namespace (and the app origin the realm links to) in a
# copy of gno/, ready for gnokey maketx addpkg. Onyx has no named namespaces,
# so the namespace is the deployer's own g1 address.
#
#   scripts/set-namespace.sh <deployer g1 address> <app origin> <version> [out dir]
#
# Packages are immutable once added, so each deploy gets a version suffix:
# v0 for the early approval-queue deploy, v1 for the final one, e.g.
# gno.land/p/<addr>/hat/v1. Default out dir: ./deploy (gitignored).
# The repo itself is never modified.
set -euo pipefail
ADDR=${1:?deployer g1 address}
ORIGIN=${2:?app origin, e.g. https://urim.vercel.app}
VER=${3:?version, e.g. v0 or v1}
OUT=${4:-deploy}
DEV=g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5
[[ $ADDR =~ ^g1[0-9a-z]{38}$ ]] || { echo "not a g1 address: $ADDR" >&2; exit 1; }
[[ $VER =~ ^v[0-9]+$ ]] || { echo "version must look like v0, v1: $VER" >&2; exit 1; }
[[ $ORIGIN =~ ^https?://[^/\"]+$ ]] || { echo "origin must be scheme://host with no path: $ORIGIN" >&2; exit 1; }
cd "$(dirname "$0")/.."
rm -rf "$OUT" && mkdir -p "$OUT"
for pkg in p/hat r/urim r/rolecall; do
  mkdir -p "$OUT/$pkg"
  # Ship code only: tests and filetests stay behind.
  find "gno/$pkg" -maxdepth 1 -type f \( -name '*.gno' ! -name '*_test.gno' -o -name gnomod.toml \) -exec cp {} "$OUT/$pkg/" \;
done
grep -rl "$DEV" "$OUT" | xargs sed -i -E "s#$DEV/(hat|urim|rolecall)\"#$ADDR/\1/$VER\"#g"
! grep -rq "$DEV" "$OUT" || { echo "a dev path was left behind" >&2; exit 1; }
sed -i "s#AppOrigin = \"http://localhost:3000\"#AppOrigin = \"$ORIGIN\"#" "$OUT/r/urim/config.gno"
grep -q "$ORIGIN" "$OUT/r/urim/config.gno"
echo "Ready in $OUT/:"
grep -h '^module' "$OUT"/*/*/gnomod.toml
