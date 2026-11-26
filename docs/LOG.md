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

## 2026-11-26 — B. Package and realm, fully tested

Landed:
- `gno/p/hat`: phases and legal moves (`CanMove`), phase and per-turn deadlines in block time, roster limits,
  commit-reveal seeds, shuffler selection (`PickShufflers`, organiser excluded in rosters of 5+), mix
  validation (`CheckMix`), circle derivation (`Circle`, sorted by sha256(seed‖slot)), slip matching, Void and
  Expire. No realm storage; a one-round mode for other realms.
- `gno/r/urim`: draws in an avl tree, Ed25519 signatures verified in the realm with `crypto/ed25519.Verify`
  over `(draw id, phase, payload hash, nonce)`, per-key strictly increasing nonces, one draw per organiser key
  (so `Create` cannot be replayed), input checks, `Render` with `<gno-button>`s, `State`/`Stats` JSON for phones,
  the public counter.
- `gno/r/urimtest` (never deployed) replays real signed draws from `vectors.gno`, which
  `web/scripts/gen-vectors.mts` builds with libsodium through `web/lib/sim.ts` (the same protocol code as the app).
- `gno/r/rolecall` source landed early so gnodev loads all three packages; its filetest comes in D.
- `scripts/gnodev.sh`, `scripts/set-namespace.sh`, `web/scripts/draw6.mts`, HANDOFF v0 commands.

Verified:
- `gno test ./...`: 14 p/hat unit tests, 4 r/urim unit tests (the signed-message bytes are pinned and match
  `web/lib/protocol.ts` byte for byte), 17 r/urim filetests covering every phase and the attacks: wrong shuffler,
  organiser taking a turn, dropped slip, duplicated slot, swapped slot caught in Check, two slips for one slot,
  forged slip caught after the reveal, replayed Ready and Mix, bad signature, lock by a guest, void after
  completion, void with the wrong reason, timeout via `Expire`, restart via `Relink`, a 3-person draw.
- On gnodev v1.8.0, `make draw6` ran a 6-person draw through the relay code: 44 signed calls, then from chain
  state alone every slip opened and verified, one circle of 6, nobody drew themselves, each name received once;
  a replayed Ready was rejected by the realm (`urim: replayed or stale nonce`).
- The HANDOFF `addpkg` commands deployed `p/hat`, `r/urim` and `r/rolecall` under a fresh address namespace on
  gnodev (gas and deposits recorded in HANDOFF).

Found: gnoweb v1.8 uses a realm's leading `#` title and first paragraph as page metadata only for official and
operator pages; other realms are titled by path. Render is shaped for it anyway; rich link previews come from
the web app's own OG tags.
