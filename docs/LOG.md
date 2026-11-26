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

## 2026-11-26 — C. Phone web app and relay

Landed:
- `web/` Next.js 15.5 + Tailwind v4 + libsodium-wrappers, mobile-first, design tokens only (`app/globals.css`
  holds the given variables, then the `@theme` block; light, dark via class / `data-theme` and
  `prefers-color-scheme`, with a `data-theme="light"` escape and an Auto/Light/Dark switch).
- Create (title, budget, exchange date, live or async), share link with an OG card
  ("Urim: Secret Santa for Office Crew. 6 joined. Nobody can peek."), join with keys in IndexedDB and a
  "this phone holds your ticket" note, QR / code backup and restore, live progress strip in plain words,
  automatic turns (`lib/engine.ts`), "Waiting for Ada to open the link" with a `wa.me` nudge, the folded-slip
  reveal (reduced-motion safe) with Hide and the "your phone checked" list, the voided state with one-tap
  "Start a fresh draw with the same people" (`Relink`), and "Join the fresh draw" on every other phone.
- `app/api/relay`: only our realm's functions, shape and Ed25519 signature checked before broadcast
  (`verifyCall`, the same bytes the realm verifies), per-IP and per-draw rate limits, replay cache,
  explicit account sequence handling with retry, gas sized to the call, returns tx hash (and the
  return value, so Create can give back the draw id). `app/api/state/[id]` reads `State(id)` with
  gno-js-client. Everything network-specific is env (`lib/config.ts`), so gnodev to Onyx is env only.
- `web/vercel.json`, `docs/VERCEL.md`, HANDOFF Vercel section.

Verified: `tsc --noEmit` clean, `next build` OK (home page 109 kB first load). Against gnodev v1.8.0 with
`next start`, a Playwright run with 6 browser contexts (no wallet) created, joined, drew and revealed in
12.3 s; a tampering shuffler voided the draw on every phone and the one-tap restart worked (the e2e suite
lands in D). Screenshots of home (light), a draw (dark) and the OG card checked by eye.
