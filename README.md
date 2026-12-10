# Urim

**Draw Secret Santa names online so nobody, not even the organiser, can peek or rig who gets whom.**

Send a link to the group chat. Everyone opens it on their phone, types their name and taps Join. The
organiser taps Draw. About two minutes later each phone shows one name: the person it is buying for. No
app, no wallet, no sign-up. The draw runs on a Gno.land realm, which checks every move itself.

**Judges: [see a finished draw in 10 seconds, no login](https://urim-mu.vercel.app/judges)** · [5-minute verify path](JUDGES.md)

<p><img src="web/public/brand/logo.svg" alt="Urim logo" width="96"></p>

![Six phones run a draw: create, join, shuffle three times, check, fold, shuffle again, reveal. Each phone ends on a different name, in one circle.](docs/media/draw-6-phones.gif)

*Six browser phones on a local gnodev chain, recorded from the real app (sped up).*
Official demo video: coming soon

> Urim is an independent hackathon project for the Gno.land Gnome Tavern hackathon. It is not made or
> endorsed by Gno.land. It runs on the **testnet** only.

## Live links

| What | Link |
|---|---|
| Web app | https://urim-mu.vercel.app |
| Realm `r/urim` on gnoweb (open draws + public counter) | https://onyx.testnets.gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0 |
| A finished draw on gnoweb | https://onyx.testnets.gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0:1 |
| Package `p/hat` | https://onyx.testnets.gno.land/p/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/hat/v0 |
| Example realm `r/rolecall` (imports `p/hat`) | https://onyx.testnets.gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/rolecall/v0 |
| Deploy tx hashes (Onyx, `onyx-1`) | `p/hat 3058ccca6250929943f17c0165e287ac7b6ce48133fafb4639e9ec25b90090e2` · `r/urim c93ee6432d68ccfa23062bd8e4677278606e637a27b9caedb903b753ac5428ae` · `r/rolecall 134b9bb586c9c379afd0bba3a11deda36fc89086f33075accb2897fdbcdff1ed` |
| Usage so far (from the realm's counter) | 1 draw completed · 6 people · 1 voided |

## Why you can trust it

- **Nobody holds the list.** There is no server with the pairings, and the organiser never sees them. Each
  phone only ever learns its own name.
- **The organiser can't rig it.** Three shufflers are picked by the realm from a seed every phone helped
  make, never by the organiser. In groups of five or more the organiser is never a shuffler.
- **Nobody can draw themselves.** The tickets are arranged in one circle, and each ticket gives to the next.
- **Tampering shows.** Every phone checks that its own ticket made it through and that its slip is genuine.
  If anything is off, the draw is called off for everyone, in public, and nobody learns a pairing.
- **Every move is signed by the person who made it.** The realm checks each signature itself, so the relay
  that pays for transactions cannot fake anyone's move.

## How it works

In plain words: everyone's phone makes a secret ticket. Three people from the group, picked by the realm,
each shuffle the hat once, like passing a hat around a table. The realm arranges the shuffled tickets in
one circle. Then everyone folds their name so only the person before them in the circle can open it, and
the hat goes round once more. Each phone opens the one slip addressed to it.

The 8 steps (full detail in [`docs/PROTOCOL.md`](docs/PROTOCOL.md)):

1. **Join.** Each phone makes an Ed25519 signing key, an X25519 box key and a committed seed. Every
   state-changing call is signed over `(draw id, phase, payload hash, nonce)` and verified in the realm with
   `crypto/ed25519`; nonces per key stop replays.
2. **Lock.** The organiser locks the roster (3 to 30 people). Every phone reveals its seed; the realm hashes
   the roster and seeds with sha256 and picks 3 shufflers (everyone if there are 4 or fewer).
3. **Seal 1.** Each phone makes a fresh slot key and seals it to shuffler 3, then 2, then 1.
4. **Mix 1.** Each shuffler in turn peels one layer, shuffles and posts. The realm checks count, sizes and
   distinctness (a bad turn voids the draw on the spot), then arranges the slots in one circle.
5. **Check.** Each phone confirms its slot is in the circle, or voids the draw.
6. **Seal 2.** Each phone writes its name on a slip signed by its slot, seals it to the slot before its own
   (its Santa), and onion-seals that through the same shufflers.
7. **Mix 2, reveal.** After the second shuffle each slot has exactly one slip. Each phone opens its own,
   checks the signature, and shows "You're buying for …". A bad slip voids the draw.
8. **Public on gnoweb:** names, phase, turns done, slot fingerprints, counts, checks, and a counter.
   Never a pairing.

Code: [`gno/p/hat`](gno/p/hat) (pure package: state machine, deadlines, shuffler choice, mix checks, circle),
[`gno/r/urim`](gno/r/urim) (realm: storage, signatures, nonces, Render), [`gno/r/rolecall`](gno/r/rolecall)
(another realm using `p/hat` to deal secret Werewolf roles), [`web/`](web) (Next.js app and relay).

## Limits, honestly

- **If all three shufflers collude, they learn the pairings.** Any two cannot.
- **Tamper-evident, not tamper-proof.** Tampering is caught and voids the draw, but when the cheat keeps the
  hat's shape there is no proof of who did it.
- **Phones must stay open during their turn.** A live draw takes about 2 minutes with everyone present. The
  async mode lets each step take up to a day and shows a WhatsApp nudge for whoever is missing; a step that
  runs out of time voids the draw, and one tap restarts it with the same people.
- **Anyone in the draw can call it off** by claiming their ticket is missing. That cancels; it never reveals.
- **The relay pays gas and submits user-signed messages.** It cannot forge anything, because the realm checks
  each person's own signature, and it learns nothing the chain does not already show.
- **Three people** have only one possible circle, so each can work out the rest. Groups of 5+ get the full
  protection.

More in [`docs/SECURITY.md`](docs/SECURITY.md).

## How it is different from ZKretSanta

ZKretSanta (Devpost, 2023) was a command-line protocol with zero-knowledge circuits and a wallet. Urim needs
no ZK maths, no wallet and no install: it is a WhatsApp link that works on any phone. The realm checks every
signature itself, the gnoweb page shows the live state, and the shuffle is a reusable `p/hat` package.
`r/rolecall` shows the same package is useful beyond Christmas.

## What the relay can and cannot do

The relay is one serverless function, [`web/app/api/relay`](web/app/api/relay/route.ts). It lets a phone
opened from a WhatsApp link take part without a wallet. People who already have Adena can call the realm
directly.

| The relay can | The relay cannot |
|---|---|
| Accept a call only if it is one of `r/urim`'s functions, well formed, and signed by the participant key it names (checked against the same bytes the realm verifies) | Sign as a participant: it never sees anyone's secret key |
| Rate-limit per IP and per draw, and drop calls it has already seen | Change a call: the realm re-checks each person's signature over the payload |
| Pay gas with a throwaway testnet key from the `RELAY_KEY` secret and return the tx hash | Call any other realm or function: the realm path comes from server env and the function from a fixed list |
| Refuse or delay a call (which stalls a draw until its deadline, in public) | Learn anything the chain does not already show |

## Run it yourself (Codespaces + gnodev, 3 commands)

Open this repository in GitHub Codespaces (the `.devcontainer` installs Go, Node and the official gno
toolchain, then the web and e2e dependencies). Then:

```sh
make chain    # terminal 1: gnodev with p/hat, r/urim, r/rolecall and a funded throwaway relay key
make web      # terminal 2: the app on port 3000 (open the forwarded port on your phone)
make draw6    # terminal 3: a scripted 6-person draw through the relay, checked from chain state
```

gnoweb for the local chain is on port 8888 (`/r/g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5/urim`). To try it by
hand, open port 3000 in six browser tabs or phones, create a draw in one, and join from the others.

## Tests

| What | Command | Covers |
|---|---|---|
| Gno unit tests + filetests | `make test` (`cd gno && gno test ./...`) | `p/hat` phases, limits, deadlines, shuffler choice, mix checks, circle; `r/urim` message format and input checks; 17 `r/urim` filetests replaying genuinely signed draws, including wrong shuffler, organiser taking a turn, dropped slip, duplicated slot, swapped slot, two slips for one slot, forged slip, replayed calls, bad signature, guest lock, timeouts, void flows and restart; `r/rolecall` deal |
| Lint | `make lint-gno` | `gno lint ./...` |
| Browser e2e | `make e2e` (with `make chain` and `make web` running), or `cd e2e && E2E_START=1 npx playwright test --trace off` | 6 browser contexts as 6 friends: one circle, nobody gets themselves, nothing leaks in any page or response; a tampering shuffler voids the draw on every phone and one tap restarts it; a short hat is voided by the realm; the relay rejects replays, forged signatures and other functions |
| Scripted draw | `make draw6` | 44 relayed calls on a running chain, then every slip is opened from chain state |
| Regenerate filetest vectors | `make vectors` | rebuilds `gno/r/urimtest/vectors.gno` with libsodium |

CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs gitleaks, `gno lint`, `gno test` and the
Playwright suite on every push to `main`.

## Configuration

Everything network-specific is env, so the same build points at gnodev or Onyx: `ONYX_RPC`, `CHAIN_ID`,
`URIM_REALM_PATH`, `HAT_PKG_PATH`, `ROLECALL_REALM_PATH`, `GNOWEB_URL`, `APP_ORIGIN`, and the secret
`RELAY_KEY`. See [`.env.example`](.env.example) and [`docs/VERCEL.md`](docs/VERCEL.md). Deploy steps are in
[`docs/HANDOFF.md`](docs/HANDOFF.md); the engineering log is [`docs/LOG.md`](docs/LOG.md).

## License

MIT. See [LICENSE](LICENSE).
