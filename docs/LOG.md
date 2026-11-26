# Engineering log

Dated entries, newest last. Each says what landed and how it was verified.

## 2026-11-26 — A. Skeleton

Landed: repo layout (`gno/p/hat`, `gno/r/urim`, `gno/r/rolecall`, `web/`, `e2e/`, `scripts/`),
`.devcontainer` that runs the official gno installer pinned to v1.8.0 (the version Onyx runs today,
per `misc/deployments/onyx.gno.land/UPGRADES.md`), extra `.gitignore` guards for keys and mnemonics,
`.env.example` with names only, `Makefile` entrypoints, CI workflow (gitleaks, gno lint + test,
Playwright), `docs/PROTOCOL.md`, this log, and a structured `docs/HANDOFF.md`.

Verified: read the v1.8.0 sources of `crypto/ed25519` (`Verify(pub, msg, sig) bool`, rejects
small-order keys) and `chain/runtime`; Onyx RPC answers `/status` and serves `gno.land/p/nt/avl/v0`;
the gitleaks release URL used in CI resolves. Onyx has no named namespaces, so deploy paths use the
deployer address (noted in HANDOFF).
