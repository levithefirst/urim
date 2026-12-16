# Urim — master Claude Code prompt

Copy everything between `BEGIN PROMPT` and `END PROMPT` into Claude Code (web is fine from a phone). Target the private GitHub repo **https://github.com/levithefirst/urim**. Do not change the repository's visibility. It must stay private until an explicit OK on submit day (Thu 17 Dec 2026).

The list after `END PROMPT` is for Grok Bot, not for Claude Code.

---

## BEGIN PROMPT

You are the sole engineer on "Urim", an entry to the Gno.land Gnome Tavern hackathon on DoraHacks.

Work in the private GitHub repo `levithefirst/urim` (https://github.com/levithefirst/urim). Clone it and work on the default branch. **Do not make the repo public. Do not change visibility settings.** The repo stays private until submit day. If a MIT LICENSE (copyright 2026 Morounfoluwa David), a short README stub, and a `.gitignore` are already present, keep the license text and only expand the README as specified below; if they are missing, add them.

Deadline: Fri 18 Dec 2026 01:00 UTC. Be submission-ready (from the engineering side) by Thu 17 Dec 17:00 UTC.

I work from a phone. Use GitHub Codespaces (or a Railway Sandbox) with a `.devcontainer` for the gno toolchain (gno, gnodev, gnokey via the official installer). Use GitHub Actions for tests. Use Vercel for the web app and the relay. No local install on the phone is required.

Testnet only (Gno.land Onyx, chain id `onyx-1`). Throwaway keys come from environment / Codespaces / Vercel secrets that Grok Bot will set. Never commit a mnemonic, private key, or `.env` value. Put gitleaks in CI. Never name the project with a "Gno" prefix, and never suggest it is an official Gno.land product.

Product, one sentence: "Draw names for a gift exchange online so nobody, not even the organiser, can peek or rig who gets whom."

Judging: technical quality 40% (correct, clear, idiomatic Gno that works as described; core devs will read it), user appeal 20%, creativity 20%, docs & demo 20%. Hard requirements for the eventual submission (you make the repo ready for them; you do not publish, film, or submit): a live testnet deployment link, a public repo (Grok Bot will open visibility on submit day — you must leave it private), a genuine realm or package, a README a stranger can follow, a demo video, and a short description. No mockups or undeployed-only code.

### What you must not do

Grok Bot, not you, handles accounts, API keys, testnet coins/faucet, namespace registration, running deploys, deploy-queue requests, the logo, the demo video, the X post, submission copy, and real-user outreach. Do not try to sign up for services, mint or fund keys, hit the faucet, talk to organisers or Discord/Telegram, generate a logo, write a video script or shoot footage, draft or post the DoraHacks / X copy, or message real groups.

Whenever one of those is blocking a later step, write the exact request into `docs/HANDOFF.md` (who: Grok Bot, what, exact commands or links, and any placeholder the web app should read from env) and keep going on everything that is not blocked. Leave placeholders in the README for live links, tx hashes, usage numbers, the logo, and the video URL.

### Read first, then follow exactly

- https://docs.gno.land — realm basics, Render, gnoweb (including v1.7 `<gno-button>`, IPFS images, page metadata), testing and filetests, gnokey, and the networks page for Onyx RPC and chain id.
- The Gno v1.7 release notes.
- The source of `gnovm/stdlibs/crypto/ed25519` and `chain/runtime`.
- Use current standard-library API names; several were renamed in 2026.

Write `docs/PROTOCOL.md` from the protocol section below, in both plain words and the technical 8-step form, including the honest limits.

### Architecture

The chain is the only source of truth. No application database is required. (Do not add Neon or any other store unless a later, clearly justified need appears; the in-app WhatsApp nudge is just a `wa.me` / share link with a prefilled message, not a hosted messaging integration.)

```
phones (Next.js, libsodium-wrappers)
    │  signed messages (Ed25519 over draw id, phase, payload hash, nonce)
    ▼
Vercel function  web/app/api/relay
    │  broadcasts MsgCall with a throwaway testnet key from env
    │  never sees user secret keys
    ▼
Onyx (onyx-1)
    r/urim  ──imports──►  p/hat
    r/rolecall ──imports──►  p/hat
```

People who already have Adena may call the realm directly. The relay exists so a normal phone, opened from a WhatsApp link, needs no wallet and no install.

Layout:

- `gno/p/hat` — pure package: draw state machine, legal phase transitions, phase deadlines in block time, shuffler selection, mix validation, circle derivation, size limits, and checks. No realm storage. Reusable by other realms.
- `gno/r/urim` — realm: storage of draws, Ed25519 signature checks, nonce/replay protection, Render (gnoweb buttons and page metadata), a tiny public counter (draws completed, people, voided).
- `gno/r/rolecall` — tiny example realm (~60 lines) that imports `p/hat` to deal secret Werewolf / Mafia roles (1 werewolf, 1 seer, the rest villagers). Its own filetest. This is how we show `p/hat` is reusable and aim at the retention prize's "imported by another project" condition.
- `web/` — Next.js 15, Tailwind v4, libsodium-wrappers, mobile-first (it will be opened from WhatsApp on cheap Android phones too).
- `web/app/api/relay` — Vercel function: accepts only well-formed, user-signed messages for our realm's functions; rate-limits per draw and IP; signs and broadcasts `MsgCall` with the throwaway testnet key from env; returns the tx hash.
- `e2e/` — Playwright: 6 browser contexts = 6 friends.
- `.devcontainer/` — Codespaces (or a Railway Sandbox) with the official gno toolchain installer.
- `.github/workflows/` — CI: `gno test` / filetests, Playwright e2e, gitleaks.
- `docs/PROTOCOL.md`, `docs/LOG.md`, `docs/SECURITY.md`, `docs/HANDOFF.md`, `docs/DEMO.md` (engineering demo-readiness checklist only).

### Protocol (implement exactly)

Phases, in order: Join → Locked → Seal1 → Mix1 (3 turns) → Check → Seal2 → Mix2 (3 turns) → Revealed | Voided. Deadlines per phase are measured in block time.

**In plain words:** everyone's phone makes a secret ticket. Three people from the group, picked by the realm and not by the organiser, each shuffle the hat once, the way you'd pass a hat around a table. The realm arranges the shuffled tickets in one circle, so nobody can ever draw themselves. Then everyone folds their name so only the person before them in the circle can open it, and the hat goes round once more. Each phone opens the one slip addressed to it. Unless all three shufflers team up, nobody can work out who got whom, and that includes the organiser and me. Every phone checks automatically that its own ticket made it through, so if anyone tampers with the hat, the draw is called off for everyone.

**Technically:**

1. *Join.* Each browser makes an Ed25519 signing key and an X25519 box key (libsodium). The realm stores name, signing pubkey and box pubkey, and every later call is signed and verified **in the realm** with `crypto/ed25519`. Every state-changing call carries the participant's Ed25519 signature over `(draw id, phase, payload hash, nonce)`. Reject replays (nonce per key).
2. *Lock.* The organiser locks the roster (3 to 30 people). The realm picks 3 shufflers by hashing the locked roster with sha256 (or uses everyone if n ≤ 4). The organiser can't hand-pick them.
3. *Seal 1.* Each person makes a fresh slot keypair and posts an onion: their slot pubkey sealed to shuffler 3, then 2, then 1 (`crypto_box_seal`).
4. *Mix 1.* Shuffler 1 peels one layer, shuffles and posts; then 2; then 3. Only the expected shuffler may act, in order. The realm checks that the count is unchanged and the slots are distinct 32-byte keys, then publishes the anonymous slot list. The circle is simply list order: slot k gives to slot k+1, wrapping round. One circle of length n ≥ 3 means nobody gets themselves. Store nothing that links a slot to a person.
5. *Check.* Every phone confirms its own slot is in the list. If one is missing, that person's phone calls `Void()` with a signed claim, and the draw is publicly cancelled ("tamper shows").
6. *Seal 2.* Each person finds the slot *before* theirs (their Santa) and posts an onion of `(santaSlotPub, box_seal(santaSlotPub, myName))` through the same three shufflers.
7. *Mix 2 → Reveal.* After the second shuffle, the realm holds n (slot, sealed name) pairs that nobody can link to their senders. Each phone opens the one addressed to its slot and sees who it's buying for. A missing or duplicate slip also voids the draw. `Void()` may be called by any participant, signed, during Check or after Mix2, with reason "my slot is missing" / "my slip is missing or duplicated".
8. *What's public on gnoweb:* names, phase, which shuffle turns are done, slot fingerprints (first 6 hex chars), counts, checks passed, and a tiny public counter (draws completed, people, voided). Nothing secret. `Render("")` lists open draws. `Render(":<id>")` shows title, budget note, exchange date, names joined, phase, turns done, slot fingerprints, checks passed, and `<gno-button>` links "Join on your phone" and "View in app". Add page metadata for nice previews.

Size limits: ≤ 30 people, ≤ 1 KB per blob, to keep gas and storage small.

**Honest limits (must appear in the README and in `docs/SECURITY.md`):** if all three shufflers collude, they learn the pairings. Tampering is caught and voids the draw, but there is no proof of who did it (tamper-evident, not tamper-proof). Phones must stay open during their turn ("live draw" takes about 2 minutes with everyone present; an async mode shows a WhatsApp nudge when someone is missing). The relay pays gas and submits user-signed messages; it cannot forge anything because the realm checks each person's own signature, and it learns nothing the chain does not already show.

**Different from ZKretSanta (devpost 2023):** that was a command-line protocol with ZK circuits and a wallet. Urim needs no ZK maths, no wallet and no install. It is a WhatsApp link that works on any phone, the realm checks every signature itself, the gnoweb page shows the live state, and the shuffle is a reusable `p/hat` package. `r/rolecall` shows the same package is useful beyond Christmas.

### Design tokens (use only these)

Put the following into `web/app/globals.css` (CSS variables first, then the Tailwind v4 `@theme` block). Use them as `bg-bg`, `bg-surface`, `text-text`, `text-text-2`, `bg-accent text-on-accent`, `text-accent-text`, `border-border`, `ring-focus`, `text-success`, `text-warning`, `text-danger`. No other palette. No purple-blue gradient, no neon, no glass.

```css
:root {
  --bg: #FCF9FB;
  --bg: oklch(0.985 0.004 337);
  --surface: #FFFFFF;
  --surface: oklch(1.000 0.000 0);
  --surface-2: #F6F0F3;
  --surface-2: oklch(0.961 0.008 345);
  --border: #867D82;
  --border: oklch(0.599 0.013 343);
  --border-subtle: #E4DEE1;
  --border-subtle: oklch(0.906 0.008 345);
  --text: #1A1417;
  --text: oklch(0.200 0.011 347);
  --text-2: #5D5559;
  --text-2: oklch(0.459 0.012 346);
  --accent: #A4277A;
  --accent: oklch(0.499 0.180 345);
  --accent-hover: #8F1F6A;
  --accent-hover: oklch(0.450 0.165 345);
  --on-accent: #FFFFFF;
  --on-accent: oklch(1.000 0.000 0);
  --accent-text: #9F2777;
  --accent-text: oklch(0.490 0.175 345);
  --focus: #9F2777;
  --focus: oklch(0.490 0.175 345);
  --success: #1D7D3E;
  --success: oklch(0.520 0.130 150);
  --warning: #A46400;
  --warning: oklch(0.561 0.124 67);
  --danger: #C51E21;
  --danger: oklch(0.530 0.200 27);
}
.dark, [data-theme="dark"] {
  --bg: #0F0C0E;
  --bg: oklch(0.159 0.007 338);
  --surface: #191517;
  --surface: oklch(0.201 0.007 346);
  --surface-2: #231F21;
  --surface-2: oklch(0.245 0.007 346);
  --border: #6E666A;
  --border: oklch(0.519 0.012 346);
  --border-subtle: #312C2F;
  --border-subtle: oklch(0.300 0.009 341);
  --text: #F6F2F4;
  --text: oklch(0.965 0.005 345);
  --text-2: #AFA9AC;
  --text-2: oklch(0.741 0.008 345);
  --accent: #E977BB;
  --accent: oklch(0.720 0.161 345);
  --accent-hover: #F691CC;
  --accent-hover: oklch(0.780 0.140 345);
  --on-accent: #16070D;
  --on-accent: oklch(0.156 0.029 355);
  --accent-text: #EF8BC5;
  --accent-text: oklch(0.760 0.139 345);
  --focus: #EF8BC5;
  --focus: oklch(0.760 0.139 345);
  --success: #67D283;
  --success: oklch(0.780 0.150 150);
  --warning: #F3B94C;
  --warning: oklch(0.820 0.140 80);
  --danger: #FE6C61;
  --danger: oklch(0.710 0.180 27);
}
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {
  --bg: oklch(0.159 0.007 338);
  --surface: oklch(0.201 0.007 346);
  --surface-2: oklch(0.245 0.007 346);
  --border: oklch(0.519 0.012 346);
  --border-subtle: oklch(0.300 0.009 341);
  --text: oklch(0.965 0.005 345);
  --text-2: oklch(0.741 0.008 345);
  --accent: oklch(0.720 0.161 345);
  --accent-hover: oklch(0.780 0.140 345);
  --on-accent: oklch(0.156 0.029 355);
  --accent-text: oklch(0.760 0.139 345);
  --focus: oklch(0.760 0.139 345);
  --success: oklch(0.780 0.150 150);
  --warning: oklch(0.820 0.140 80);
  --danger: oklch(0.710 0.180 27);
} }
```

Tailwind v4 (`web/app/globals.css`):

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));
@theme inline {
  --color-bg: var(--bg);
  --color-surface: var(--surface);
  --color-surface-2: var(--surface-2);
  --color-border: var(--border);
  --color-border-subtle: var(--border-subtle);
  --color-text: var(--text);
  --color-text-2: var(--text-2);
  --color-accent: var(--accent);
  --color-accent-hover: var(--accent-hover);
  --color-on-accent: var(--on-accent);
  --color-accent-text: var(--accent-text);
  --color-focus: var(--focus);
  --color-success: var(--success);
  --color-warning: var(--warning);
  --color-danger: var(--danger);
}
```

Light/dark reference (do not invent new roles):

| Role | Light hex | Light OKLCH | Dark hex | Dark OKLCH |
|---|---|---|---|---|
| Background | `#FCF9FB` | `oklch(0.985 0.004 337)` | `#0F0C0E` | `oklch(0.159 0.007 338)` |
| Surface | `#FFFFFF` | `oklch(1.000 0.000 0)` | `#191517` | `oklch(0.201 0.007 346)` |
| Surface raised | `#F6F0F3` | `oklch(0.961 0.008 345)` | `#231F21` | `oklch(0.245 0.007 346)` |
| Border (controls, 3:1) | `#867D82` | `oklch(0.599 0.013 343)` | `#6E666A` | `oklch(0.519 0.012 346)` |
| Divider | `#E4DEE1` | `oklch(0.906 0.008 345)` | `#312C2F` | `oklch(0.300 0.009 341)` |
| Text | `#1A1417` | `oklch(0.200 0.011 347)` | `#F6F2F4` | `oklch(0.965 0.005 345)` |
| Text secondary | `#5D5559` | `oklch(0.459 0.012 346)` | `#AFA9AC` | `oklch(0.741 0.008 345)` |
| Brand accent | `#A4277A` | `oklch(0.499 0.180 345)` | `#E977BB` | `oklch(0.720 0.161 345)` |
| Accent hover | `#8F1F6A` | `oklch(0.450 0.165 345)` | `#F691CC` | `oklch(0.780 0.140 345)` |
| Text on accent | `#FFFFFF` | `oklch(1.000 0.000 0)` | `#16070D` | `oklch(0.156 0.029 355)` |
| Accent as text / links | `#9F2777` | `oklch(0.490 0.175 345)` | `#EF8BC5` | `oklch(0.760 0.139 345)` |
| Focus ring | `#9F2777` | `oklch(0.490 0.175 345)` | `#EF8BC5` | `oklch(0.760 0.139 345)` |
| Success | `#1D7D3E` | `oklch(0.520 0.130 150)` | `#67D283` | `oklch(0.780 0.150 150)` |
| Warning | `#A46400` | `oklch(0.561 0.124 67)` | `#F3B94C` | `oklch(0.820 0.140 80)` |
| Danger | `#C51E21` | `oklch(0.530 0.200 27)` | `#FE6C61` | `oklch(0.710 0.180 27)` |

Text on the accent: white on `#A4277A` is 6.67:1 (light), and `#16070D` on `#E977BB` is 7.31:1 (dark). Both pass AA. Support light and dark (class + `prefers-color-scheme`, with a `data-theme="light"` escape). Lighthouse mobile ≥ 90.

### Build, committing after each step with a `docs/LOG.md` entry

Work these in order. After every lettered step: commit on the default branch (repo stays private), and append a dated entry to `docs/LOG.md` saying what landed and how you verified it.

**A. Skeleton.** Repo layout as above. `.devcontainer` installs the official gno toolchain. `.gitignore` covers `.env`, `.env.*` (keep `.env.example` with empty placeholders only), keys, mnemonics, `node_modules`, Next.js / Vercel / Playwright artifacts, and local gnokey keyrings. `.env.example` lists, with no values: Onyx RPC URL, chain id `onyx-1`, realm and package paths, relay key (Vercel secret only), and the public web origin. GitHub Actions workflow stubs. `docs/PROTOCOL.md`, empty `docs/LOG.md`, empty-but-structured `docs/HANDOFF.md`.

**B. Package and realm, fully tested.** Implement `p/hat` and `r/urim` exactly as the protocol describes. Unit tests in `p/hat`. Filetests for every phase in `r/urim`, including attacks: wrong shuffler, dropped slip, duplicated slot, replayed signature, organiser trying to call a shuffler turn, Void flows. Then run a scripted 6-person draw on `gnodev` in Codespaces. When green, write the exact `gnokey maketx addpkg` commands for `p/hat` and `r/urim` into `docs/HANDOFF.md`, marked "v0, to get into the approval queue early (target Tue 8 Dec)". Do not run the deploy, do not fund keys, and do not ask organisers about the queue.

**C. Phone web app and relay.** Mobile-first, tokens only.

1. *Create a draw:* title, budget note, exchange date. Produce a share link with a rich OG preview image, e.g. "Urim: Gift exchange for Office Crew. 6 joined. Nobody can peek."
2. *Join:* type your name and press Join. Keys are made and kept in IndexedDB. Show a "this phone holds your ticket; don't clear your browser" note, plus an export-as-QR backup.
3. *Live draw screen:* who's here, the organiser's Draw button, then a progress strip in plain words ("Shuffling 1 of 3… Checking your ticket… Folding your name… Shuffling again…"). When it is this phone's turn, do it automatically. Show "Waiting for Ada to open the link" with a WhatsApp nudge button (prefilled share / `wa.me` link — no third-party messaging API).
4. *Reveal:* a big folded-slip animation (respect `prefers-reduced-motion`) that opens to "You're buying for Tomás". Plus "Hide" and a "Is this right? Your phone checked: ✓ your ticket made it ✓ one slip for you ✓ nobody tampered".
5. *Voided state:* a calm explanation and a one-tap "Start a fresh draw with the same people".
6. *Relay* (`web/app/api/relay`): accepts only well-formed, user-signed messages for our realm's functions, rate-limits per draw and IP, signs and broadcasts `MsgCall` with the throwaway testnet key from env, and returns the tx hash. It never sees any user's secret key. The README must say exactly what the relay can and cannot do.
7. Use `gno-js-client` (or the RPC client the current docs recommend) for reads; poll or subscribe for phase changes.
8. Point the app at realm / package paths and RPC via env, so Grok Bot can flip from `gnodev` to Onyx without a code change. A Vercel config (`vercel.json` if needed) and a documented preview deploy against `gnodev` first, then against Onyx once the on-chain deploy is live.

**D. End-to-end tests, rolecall, security doc, final deploy commands.**

1. Playwright e2e in GitHub Actions: 6 contexts join, the organiser draws, everyone reveals. Assert each person gets exactly one receiver, nobody gets themselves, it is one single circle, and no page or network response ever contains another person's pairing. Attack runs: a shuffler drops a slip → the draw is voided; the relay replays a message → rejected.
2. `r/rolecall` as specified, with its own filetest.
3. `docs/SECURITY.md`: the threat model in plain words (who can learn what, the 3-shuffler collusion limit, tamper-evident not tamper-proof, the relay's powers, what is public on gnoweb, what lives only on the phone).
4. Write the exact final `gnokey maketx addpkg` commands for `p/hat`, `r/urim` and `r/rolecall` into `docs/HANDOFF.md` (fresh paths if v0 is immutable), target Sat 12 Dec, and document how to point the web app at them. Include a short `gnodev` recording / script path Grok Bot can use as a fallback if Onyx approval is still pending on 16 Dec. Do not run the deploy or contact organisers.

**E. README and demo readiness (not the video, not submission copy).**

`README.md` must contain:

- The one-sentence product line.
- A 60-second GIF of a successful 6-person draw (you record this from the app / Playwright; leave a slot for the later official demo video URL).
- "Why you can trust it" in plain words.
- How it works (the 8 steps).
- Limits, stated honestly.
- How it is different from ZKretSanta.
- Deployment links (realm, package, rolecall, gnoweb pages, web app) as placeholders until Grok Bot fills the live values.
- Run it yourself: Codespaces + `gnodev` in 3 commands.
- Tests and how to run them (`gno test`, filetests, Playwright).
- What the relay can and cannot do.
- License (MIT).

`docs/DEMO.md` is an engineering demo-readiness checklist (see below), not a video script and not submission copy. Do not write `docs/SUBMISSION.md`. Do not draft social posts.

**F. Polish until the acceptance criteria are all green.** Fix any failing test, any leaked pairing, any token misuse, any committed secret, any "Gno" prefix, and any undocumented env var. The tree must be something a stranger can clone in Codespaces and run.

### Deploy config and scripts you must leave in the repo

You write the files and commands; Grok Bot runs anything that touches keys, faucets, networks, or the approval queue.

- `docs/HANDOFF.md` with copy-pasteable `gnokey maketx addpkg` (and any follow-up `maketx` / `send`) for v0 and for final, including the expected package paths, chain id `onyx-1`, and a checklist: fund addresses, set secrets, run v0, record tx hashes and date, run final, point Vercel env at the live paths, record gnoweb URLs.
- `.env.example` (names only) and a short `docs` note on Vercel env: `ONYX_RPC`, `CHAIN_ID`, `URIM_REALM_PATH`, `HAT_PKG_PATH`, `ROLECALL_REALM_PATH`, `RELAY_KEY` (secret), `APP_ORIGIN`.
- Devcontainer + a `Makefile` or `scripts/` entrypoint: `gno test ./gno/...`, `gnodev` for local/Codespaces, and the Playwright command.
- GitHub Actions: tests on every push; gitleaks; no secrets in logs.
- Vercel project config for `web/`, with the relay function at `web/app/api/relay`.

### Demo-readiness checklist (put this in `docs/DEMO.md` and make it true)

The official 2-minute video and the live-table filming are Grok Bot's job. Your job is to make the product demonstrable:

- [ ] A 6-person happy-path can be run in under ~2 minutes on 6 browser contexts (and looks right on a phone viewport).
- [ ] A share link shows a correct OG preview card.
- [ ] Join, Draw, automatic shuffle turns, reveal animation (and a reduced-motion path), and the "your phone checked" list all work without a wallet.
- [ ] Organiser screen and the gnoweb `Render(":<id>")` page show names, phase, ticks, slot fingerprints, and nothing that reveals a pairing.
- [ ] A tamper path is one command or one e2e run away: a shuffler drops a slip and every client shows a calm "tampered, draw cancelled" state, with one-tap restart.
- [ ] `r/rolecall` can be shown importing `p/hat`; filetests and CI are green and screenshot-able.
- [ ] README "run it yourself" path works in Codespaces.
- [ ] Placeholders exist for: live Onyx links, tx hashes, usage-counter numbers, logo at `web/public/brand/`, official video URL.
- [ ] A short silent GIF (or screen recording) of the happy path is in the README.

### Acceptance criteria

The work is done when all of the following are true:

1. `p/hat`, `r/urim`, and `r/rolecall` exist, are idiomatic Gno, and match `docs/PROTOCOL.md`.
2. Every phase of the state machine is covered by unit tests and/or filetests, including the attack cases listed above, and CI is green.
3. A scripted or Playwright 6-person draw produces one single circle: nobody gets themselves, each name is received by exactly one Santa, and no client-visible page or network response leaks another person's pairing.
4. Signatures are verified in the realm with `crypto/ed25519`; replays are rejected; the organiser cannot pick shufflers or take a shuffler turn.
5. `Void()` works as specified; tampering voids the draw for everyone.
6. gnoweb Render lists draws and shows a single draw with metadata, `<gno-button>`s, fingerprints, checks, and the public counter — and never a pairing.
7. The web app implements create, share (with OG), join (IndexedDB + QR backup), live progress, automatic turns, WhatsApp nudge, reveal, hide, void + restart, light/dark, reduced motion, and Lighthouse mobile ≥ 90, using only the tokens above.
8. The relay only accepts signed calls to our functions, is rate-limited, uses the env key, returns a tx hash, and never handles user secret keys.
9. `r/rolecall` imports `p/hat` and deals hidden Werewolf/Mafia roles, with its own filetest.
10. `.devcontainer`, CI (gno tests, Playwright, gitleaks), `.env.example`, Vercel/relay config, and `docs/HANDOFF.md` with exact v0 and final `gnokey` commands are in the repo.
11. README and `docs/SECURITY.md` are complete and honest, as specified. `docs/DEMO.md` is a green readiness checklist. No submission copy, no X post draft, no logo, no real-user messages.
12. No secrets in git. No "Gno" prefix in the product name. Repo visibility is still private.
13. A stranger can follow the README, open Codespaces, and run the 6-person draw on `gnodev`.

## END PROMPT

---

# What Grok Bot will do

Claude Code must not do the items below. Grok Bot (and Fluid, where a human has to be on screen or sign in) will.

1. **Accounts.** Connect or create whatever accounts the build needs (Vercel for the web app and relay, GitHub Codespaces or Railway Sandbox, DoraHacks for the eventual BUIDL, Gno Discord/Telegram for support). Hook the private `levithefirst/urim` repo up to Vercel and CI without making the repo public.
2. **API keys and secrets.** Generate the throwaway testnet keys (one deployer key, one relay key, via gnokey in Codespaces). Put them only in Codespaces / Vercel secrets. Post the addresses, not the keys, into `docs/HANDOFF.md` (or tell Claude the addresses so it can document them).
3. **Testnet coins / faucet.** Fund those addresses from faucet.gno.land. If the faucet needs a GitHub sign-in or a captcha, do a screen handoff with Fluid.
4. **Namespace.** Deploy under the deployer address, or register a name if the testnet users realm needs one (docs.gno.land "Users and Teams"). No "gno" in the name. Target Fri 4 Dec 2026, Africa/Lagos.
5. **Deploy-queue requests.** Run the exact `gnokey maketx addpkg` commands Claude writes in `docs/HANDOFF.md`. v0 (`p/hat` and `r/urim`) on Tue 8 Dec 2026, Africa/Lagos, to enter the Onyx hand-approval queue early. Final (`p/hat`, `r/urim`, `r/rolecall`) on Sat 12 Dec 2026, Africa/Lagos, using fresh paths if v0 is immutable. Record tx hashes and dates. Ask in the Gno Discord/Telegram how approval works and how long it takes. If approval is still pending on 16 Dec, raise it with the organisers and keep the tx hashes plus a `gnodev` recording for the submission. Then set Vercel env to the live paths and fill the README placeholders (realm, package, rolecall, gnoweb, web app).
6. **Logo.** Generate through ChatGPT, inspect, and export to `web/public/brand/` (Wed 9 Dec 2026, Africa/Lagos).
7. **Demo video.** Shoot the official 2:00 video (Wed 16 Dec 2026, Africa/Lagos). Prefer real phones for the WhatsApp-join and table-draw shots (Fluid's Pixel + friends if possible); the rest can be recorded from the box desktop. Use the engineering checklist in `docs/DEMO.md` as the source of truth for what must be on screen.
8. **X post and submission copy.** Draft the DoraHacks short description / BUIDL text and the X post (Griot can draft). Submit and post only after Fluid's explicit OK, on Thu 17 Dec 2026, 6 PM Africa/Lagos. Fluid signs in to DoraHacks if the account is his. Also open the GitHub repo from private to public only on that explicit submit-day OK — never earlier.
9. **Real-user outreach.** Fluid picks 2 to 3 real groups (friends, an office, a family) for 13–16 Dec 2026, Africa/Lagos. Draft the WhatsApp invite for Fluid to send ("Doing a gift exchange this year? I made a link where nobody can peek, not even whoever sets it up. Takes a minute, works on any phone. Want to try it for ours?"). Collect usage numbers (draws completed, people, voided) and fill them into the README / submission once they exist. Claude Code must not message anyone.
