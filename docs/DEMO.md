# Demo readiness (engineering checklist)

This is not a video script. It lists what must be true for the product to be demonstrable, and how each
item was checked. Filming and the official video are Grok Bot's job (see `docs/HANDOFF.md`).

- [x] **A 6-person happy path runs in under ~2 minutes on 6 browser contexts, and looks right at phone size.**
  `e2e/tests/draw.spec.ts` (Pixel 7 profile): reveal 12.3 s after Draw on gnodev. GIF in the README
  (`docs/media/draw-6-phones.gif`, 360 px wide phones, light and dark).
- [x] **A share link shows a correct OG preview card.** `/d/<id>` has `og:title`, `og:description` and
  `og:image` in the initial `<head>`; the image route renders "Gift exchange for Office Crew / 6 joined.
  The organiser can't peek." Check: `curl -s <app>/d/<id> | grep og:`.
- [x] **Join, Draw, automatic shuffle turns, the reveal animation (and a reduced-motion path), and the
  "your phone checked" list all work without a wallet.** e2e runs with no wallet. The slip animation sits
  inside `@media (prefers-reduced-motion: no-preference)`; with reduced motion the slip simply appears.
- [x] **The organiser screen and the gnoweb `Render(":<id>")` page show names, phase, ticks, slot
  fingerprints, and nothing that reveals a pairing.** Filetests pin the Render output for every phase;
  the e2e checks the gnoweb page and every response body for pairings.
- [x] **A tamper path is one command or one e2e run away.** `cd e2e && npx playwright test tests/attacks.spec.ts`.
  By hand: in one phone's browser console run `localStorage.setItem("urim:tamper","swap")` before Draw; if that
  phone becomes a shuffler it swaps a ticket, and every phone shows "This draw was called off" with
  "Start a fresh draw with the same people" (one tap; the others get "Join the fresh draw").
  `"drop"` instead of `"swap"` makes the realm itself void the draw on the spot.
- [x] **`r/rolecall` can be shown importing `p/hat`; filetests and CI are green and screenshot-able.**
  `gno/r/rolecall/rolecall.gno` imports `gno.land/p/.../hat`; `gno test ./r/rolecall/ -v` prints the deal.
  CI: the Actions tab, workflow `ci`.
- [x] **The README "run it yourself" path works in Codespaces.** `make chain`, `make web`, `make draw6`,
  verified in this container with the same scripts (see `docs/LOG.md`).
- [x] **Placeholders exist** for live Onyx links, tx hashes and usage numbers (README "Live links") and the official video URL (`<DEMO_VIDEO_URL>` in the README).
- [x] **A short silent GIF of the happy path is in the README.**

Fallback if Onyx approval is pending on 16 Dec: `docs/HANDOFF.md` section 5.

The logo landed in `web/public/brand/` (Grok Bot, merged 26 Nov) and is used by the header, icons and share card.
