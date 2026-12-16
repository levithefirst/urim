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
  ("Urim: Gift exchange for Office Crew. 6 joined. Nobody can peek."), join with keys in IndexedDB and a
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

## 2026-11-26 — D. End-to-end tests, rolecall, security doc, final deploy commands

Landed:
- `e2e/`: Playwright with 6 browser contexts (Pixel 7 profile) as 6 friends, no wallet. `draw.spec.ts`
  asserts each person gets exactly one receiver, nobody gets themselves, every name is received once, it
  is one single circle, every phone shows the checks, and no page or network response (API JSON, HTML,
  the gnoweb page) contains anyone else's pairing; plus Hide / Show. `attacks.spec.ts`: a tampering
  shuffler swaps a ticket and every phone shows the calm "called off" state, then one-tap restart brings all
  six into a fresh draw; a shuffler posting a short hat is voided by the realm on the spot; the relay
  rejects a replayed call (409), a forged signature (400) and a non-realm function (400).
- CI: the gno toolchain now comes from the official installer with `--from-source` and Go 1.25.9, because
  the release binaries look for the stdlibs at their build path (CI run 3 failed on exactly that). The
  devcontainer does the same. CI runs on pushes to `main` and on PRs.
- `gno/r/rolecall`: Werewolf roles (1 werewolf, 1 seer, villagers) through a one-round `p/hat`, players
  identified by their own wallet address; filetests for a 5-player deal and for a guest trying to lock.
- `docs/SECURITY.md`: threat model in plain words, honest limits, the relay's powers, what is public,
  what lives only on the phone, and where each check is enforced.
- HANDOFF: versioned paths (`.../hat/v0` now, `.../v1` final) because packages are immutable,
  `scripts/set-namespace.sh <addr> <origin> <version>`, exact v0 and final `gnokey maketx addpkg` commands,
  how to point Vercel at them, gnoweb URLs to record, and the gnodev fallback for 16 Dec.

Verified: `gno test ./...` green (p/hat, r/urim, r/rolecall). Playwright: 4 of 4 passed locally against
gnodev v1.8.0 + `next start` (the 6-person draw revealed in 12.3 s). The v1 commands deployed all three
packages under a fresh address namespace on gnodev, and `make draw6` with `URIM_REALM_PATH` pointed at that
deployed `urim/v1` completed a 6-person draw and rejected a replay.

## 2026-11-26 — E. README and demo readiness

Landed: `README.md` (product line, GIF, video placeholder, live-link / tx-hash / usage placeholders, why you
can trust it, the 8 steps, honest limits, difference from ZKretSanta, what the relay can and cannot do,
Codespaces + gnodev in 3 commands, tests, configuration, MIT), `docs/DEMO.md` (engineering readiness
checklist), `docs/media/draw-6-phones.gif` (about 58 s, recorded from the real app: six 360 px phones on
gnodev, four light and two dark, ending on six different names in one circle), `web/lib/protocol.test.ts`
(TypeScript protocol: pinned message bytes shared with the Gno test, signatures, onions, slips, simulated
draws of 3 to 12 people) run in CI, dev/test env toggles documented in `.env.example`, PROTOCOL note on
how gnoweb v1.8 uses (or does not use) realm page metadata.

Verified: Lighthouse 12.8 mobile against `next start`: home 94 performance / 100 accessibility / 100 best
practices / 100 SEO; draw page 98 / 100 / 100 / 100 after putting metadata in the initial head
(`htmlLimitedBots`) and fixing the theme button's accessible name. `npm test` 5/5. No colours outside the
tokens (hex appears only as token values in the OG image and the theme-color meta, where CSS variables
cannot be read).

## 2026-11-26 — F. Polish and acceptance check

Merged Grok Bot's logo commit (`web/public/brand/`, icons, manifest, OG wiring) and pointed README and DEMO at
it. After the merge, re-verified from scratch: `gno test ./...` green, `npm test` 5/5, `next build` OK, and
`E2E_START=1 npx playwright test` (Playwright boots a fresh gnodev and the app, as CI does) 4/4, with the
6-person draw revealed in 14.7 s. GitHub Actions: run 7 (step D) and run 8 (logo) green in all three jobs
(gitleaks, gno lint + test, Playwright e2e).

Acceptance criteria:
1. `p/hat`, `r/urim`, `r/rolecall` exist and match `docs/PROTOCOL.md`. ✓
2. Every phase covered by unit tests and filetests, attack cases included; CI green. ✓
3. Playwright and `make draw6` 6-person draws: one circle, nobody gets themselves, each name once, no
   pairing in any page or response. ✓
4. Signatures verified in the realm with `crypto/ed25519`; replays rejected; organiser cannot pick
   shufflers or take a turn (filetests z03, z07, z08, z11, z12). ✓
5. `Void()` as specified; tampering voids for everyone (filetests z04 to z06, z09, z10, z13, z17; e2e). ✓
6. Render lists draws and shows one with buttons, fingerprints, checks, counter, never a pairing. ✓
7. Web app features, light/dark, reduced motion, Lighthouse mobile 94 to 98 performance and 100 for
   accessibility, best practices and SEO, tokens only. ✓
8. Relay: signed calls to our functions only, rate limited, env key, tx hash, never sees user keys. ✓
9. `r/rolecall` imports `p/hat`, deals hidden roles, own filetests. ✓
10. `.devcontainer`, CI (gno, Playwright, gitleaks), `.env.example`, Vercel config, HANDOFF with exact v0 and
    final `gnokey` commands (rehearsed on gnodev). ✓
11. README, SECURITY and DEMO complete; no submission copy, no social posts, no outreach. ✓
12. No secrets in git (gitleaks with extra mnemonic rules); no "Gno"-prefixed name; visibility never touched. ✓
13. Codespaces path: `make chain`, `make web`, `make draw6`, exercised here with the same scripts. ✓

Still for Grok Bot (see HANDOFF): fund keys, set Vercel env, run the v0 and final deploys, fill the README
placeholders (live links, tx hashes, counter numbers, video URL). The Codespaces devcontainer itself was not
booted from here (no Codespaces access in this environment); its install steps are the same ones CI runs.

## 2026-12-10 — Round 1 fixes (judge feedback, about 6.6/10)

Order of work and commits on `main`:

1. `24d66fa` `/judges`: a labelled replay of draw #1 read live from Onyx (phases, checks, one ordinary seat with
   the slip hidden), `/judges?view=rig` (voided #2, restart #3), `JUDGES.md`, links from the homepage and README.
   No pairing is shown anywhere. We do not hold any phone's keys, so the seat card cannot show a real name.
2. `0a5dda1` Void screen: heading "Draw called off: cheat caught. Tap to restart." (timeouts say "it ran out of
   time"), no red banner, stale step errors hidden.
3. `e8b9c9f` `plainError()` in `web/lib/plain.ts`: relay 503s, "Failed to fetch" and `urim:`/`hat:` strings
   become short sentences with a retry hint. Raw bodies are never shown.
4. `152030e` Create debounced with a ref guard. The same-tick test fails without it (2 Create calls).
5. `6023aa8` `/compare`: same six names, a labelled public-seed illustration (our own code) next to draw #1.
6. `2610981` README top 9 lines, promise/limits table, "Who can see the pairs?", "What's next", setup outside
   Codespaces, `docs/PROMISE.md`. Removed the dead `make dev` target.
7. `d13227c` e2e: mid-draw offline and relay 503 test; alert checks scoped to `main`.

Accuracy note: Secret Santa Organizer's own pages say the organiser cannot see assignments after the emails
are sent, so the README does not claim it lets the organiser look. DrawNames and Elfster help pages say the
organiser can. Elfster's "How Elfster Works" page says the opposite of its help-center article; we cite the
help-center article.

Checks: unit tests 13/13; local Playwright 16/16 (attacks and resilience re-run after fixing a selector that
counted Next.js's route announcer); README cold run in a fresh dir and HOME (installer, `npm ci`, `make test`,
`make chain`, `make web`, `make draw6`) passed; `/judges` replay result in about 0.3 s at 390px; judges spec
7/7 against production.
