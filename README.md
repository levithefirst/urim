# Urim

**Draw names for a gift exchange online so nobody, not even the organiser, can peek or rig who gets whom, unless all 3 shufflers team up.**

Built as a Gno.land realm. No app, no wallet, no sign-up: send a link, and each phone shows its own one name.

**Proof Line:** The Onyx testnet counter reads 5 draws completed · 24 people · 3 voided. On mainnet, draw #1 ran with 6 people and 0 voided.

**[See a finished draw in 10 seconds, no login](https://urim-gno.vercel.app/judges)** · [Verify the mainnet draw on gnoweb](https://gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0:1) · [5-minute verify path](JUDGES.md) · [BUIDL on DoraHacks](https://dorahacks.io/buidl/54220)

Send a link to the group chat. Everyone opens it on their phone, types their name and taps Join. The
organiser taps Draw. About two minutes later each phone shows one name: the person it is buying for. The
draw runs on a Gno.land realm, which checks every move itself.

<p><img src="web/public/brand/logo.svg" alt="Urim logo" width="96"></p>

![Six phones run a draw: create, join, shuffle three times, check, fold, shuffle again, reveal. Each phone ends on a different name, in one circle.](docs/media/draw-6-phones.gif)

*Six browser phones on a local gnodev chain, recorded from the real app (sped up).*
[Watch the demo video](https://youtu.be/C5geimLsM1k)

> Urim is an independent hackathon project for the Gno.land Gnome Tavern hackathon. It is not made or
> endorsed by Gno.land. The code is live on the Gno.land mainnet. The web app and the draws shown here run on the Onyx testnet.

## Live on mainnet

| What | Path | Link |
|---|---|---|
| Realm | `gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0` | https://gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0 |
| Shuffle package | `gno.land/p/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/hat/v0` | https://gno.land/p/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/hat/v0 |
| Rolecall | `gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/rolecall/v0` | https://gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/rolecall/v0 |

Mainnet draw: https://gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0:1 (6 people, 3 shufflers, every slip opened, 0 voided). The draw took 44 transactions, all successful, in blocks 2331684 to 2331728.

## Live links

| What | Link |
|---|---|
| Web app | https://urim-gno.vercel.app |
| Realm `r/urim` on gnoweb (open draws + public counter) | https://onyx.testnets.gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0 |
| A finished draw on gnoweb (draw #1 "Office Crew", 6 people) | https://onyx.testnets.gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0:1 |
| Open draws #3 and #5 on gnoweb | Earlier test runs, seat keys discarded. They expire on their own on Dec 23 to 25 and do not affect the completed counter. |
| The cheat run: voided draw #2, restarted as draw #3 | https://onyx.testnets.gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0:2 · https://onyx.testnets.gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0:3 |
| Judges replay · cheat story · comparison | https://urim-gno.vercel.app/judges · https://urim-gno.vercel.app/judges?view=rig · https://urim-gno.vercel.app/compare |
| Package `p/hat` | https://onyx.testnets.gno.land/p/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/hat/v0 |
| Example realm `r/rolecall` (imports `p/hat`) | https://onyx.testnets.gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/rolecall/v0 |
| Proof `p/hat` is reusable: `r/rolecall` game 1, revealed, 4 players | https://onyx.testnets.gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/rolecall/v0:1 |
| Deploy tx hashes (Onyx, `onyx-1`) | `p/hat 3058ccca6250929943f17c0165e287ac7b6ce48133fafb4639e9ec25b90090e2` · `r/urim c93ee6432d68ccfa23062bd8e4677278606e637a27b9caedb903b753ac5428ae` · `r/rolecall 134b9bb586c9c379afd0bba3a11deda36fc89086f33075accb2897fdbcdff1ed` |
| Usage so far (from the realm's counter) | 5 draws completed · 24 people · 3 voided, on the Onyx testnet. |

## Why you can trust it

- **Nobody holds the list, unless all 3 shufflers team up.** There is no server with the pairings, and the
  organiser never sees them. Each phone only ever learns its own name.
- **The organiser can't rig it.** Three shufflers are picked by the realm from a seed every phone helped
  make, never by the organiser. In groups of five or more the organiser is never a shuffler.
- **No one draws themselves.** The tickets are arranged in one circle, and each ticket gives to the next.
- **Tampering shows.** Every phone checks that its own ticket made it through and that its slip is genuine.
  If anything is off, the draw is called off for everyone, in public, and nobody learns a pairing (unless all 3 shufflers team up).
- **Every move is signed by the person who made it.** The realm checks each signature itself, so the relay
  that pays for transactions cannot fake anyone's move.

## What Urim promises, and what we don't claim

| What Urim promises | What we don't claim |
|---|---|
| Nobody can see who gives to whom, unless all 3 shufflers team up: not the organiser, not other members, not the chain page, not the relay. Each phone opens only its own slip. | If all 3 shufflers collude, they could learn the pairs. Any 2 cannot. |
| A shuffler who tampers with the hat is caught by a phone, and the draw is called off for everyone, in public. | Urim detects tampering. It can't prove who cheated. |
| Nobody draws themselves. The names form one circle. | With 3 people there is only one possible circle, so each can work out the rest. Groups of 5+ get the full protection. |
| The relay can't forge a move. The realm checks each person's own signature. | The relay can stall a draw by refusing or delaying calls. A stall ends in a public void, not a wrong result. |
| Everything runs on a Gno.land realm you can read on gnoweb. | The app runs on the Onyx testnet. The replay on /judges is our own test draw. The same code is also deployed on mainnet, where draw #1 ran. |

**Who gets blamed.** If a mix turn is bad (wrong count or size, a duplicate), the realm voids the draw itself.
The "Why" line on gnoweb names the turn (for example "Mix1 turn 2"), and the People list on gnoweb marks which
person is shuffler 2, so you can see whose turn it was. (The transaction's sender is the relay, which pays for
every move, so the turn and the People list are what name the shuffler.) If a phone raises the void, for
example "Bea: my slot is missing", the reason names the reporter, not the cheater. When a cheat keeps the
hat's shape, nobody can be named.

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

## More limits, honestly

- **Phones must stay open during their turn.** A live draw takes about 2 minutes with everyone present. The
  async mode lets each step take up to a day and shows a WhatsApp nudge for whoever is missing; a step that
  runs out of time voids the draw, and one tap restarts it with the same people.
- **Anyone in the draw can call it off** by claiming their ticket is missing. That cancels; it never reveals.

More in [`docs/SECURITY.md`](docs/SECURITY.md).

## How it is different from ZKretSanta

ZKretSanta (Devpost, 2023) was a command-line protocol with zero-knowledge circuits and a wallet. Urim needs
no ZK maths, no wallet and no install: it is a WhatsApp link that works on any phone. The realm checks every
signature itself, the gnoweb page shows the live state, and the shuffle is a reusable `p/hat` package.
`r/rolecall` shows the same package is useful beyond Christmas.

## Who can see the pairs?

As of 10 Dec 2026, from each tool's own pages. Check them yourself.

| Tool | Who can see who has whom | Source |
|---|---|---|
| DrawNames | The organiser: Manage settings, then "View drawn names". | [DrawNames help](https://www.drawnames.com/help) |
| Elfster | The organiser and any assistant: "Show All Draws". | [Elfster help](https://help.elfster.com/en/articles/11500522-how-do-i-see-who-someone-or-everyone-drew) |
| secretsantaorganizer.com | It says the organiser can't see assignments after the emails are sent. The service itself makes the draw and sends the emails, so it holds the pairs. | [its office gift exchange page](https://www.secretsantaorganizer.com/en/office-secret-santa) |
| Yule Circle (Gno.land) | Anyone who reads the chain or the public seed. Its README: "The matching is not cryptographically secret." | [Yule Circle README](https://github.com/elpinyeknom/yule-circle) |
| **Urim** | **Nobody, unless all 3 shufflers team up.** Each phone opens only its own slip. | [Draw #1 on gnoweb](https://onyx.testnets.gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0:1) · [/compare](https://urim-gno.vercel.app/compare) |

## What's next

Ideas, not promises. None of this is built.

- **Fewer people to trust.** Today 3 colluding shufflers could learn the pairs. More shufflers, or a threshold
  design, would make collusion harder.
- **Name the cheater.** Today a void shows that someone tampered, not who. Signed shuffle proofs could change that.
- **More than one relay**, so no single relay can stall a draw.
- **Exclusions**, such as partners who should not draw each other.
- **An independent security review** before anyone trusts it with more than a test run.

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

**Why is there no wallet, if each phone holds a signing key?** The key lives in the browser and only signs that
phone's own moves in this one draw. It holds no money and no tokens, so there is nothing to fund or connect. The
relay pays the gas, and the realm checks each signature itself.

## Run it yourself (Codespaces + gnodev, 3 commands)

Open this repository in GitHub Codespaces (the `.devcontainer` installs Go, Node and the official gno
toolchain, then the web and e2e dependencies). Then:

```sh
make chain    # terminal 1: gnodev with p/hat, r/urim, r/rolecall and a funded throwaway relay key
make web      # terminal 2: the app on port 3000 (open the forwarded port on your phone)
make draw6    # terminal 3: a scripted 6-person draw through the relay, checked from chain state
```

### Setup outside Codespaces

You need `git`, `make` (the commands below are `make` targets), Node 22, Go 1.25.9, and the gno v1.8.0
**source tree**, because `gnodev` finds the standard library through `GNOROOT`.

Install `make` if `make --version` fails:

```sh
sudo apt-get install -y make     # Debian, Ubuntu, WSL on Windows
xcode-select --install           # macOS (installs make with the command line tools)
```

```sh
# 1. The gno toolchain, built from source at v1.8.0 (installs gno, gnokey, gnodev to ~/.gno/bin,
#    and keeps the source in ~/.gno/src)
curl --proto '=https' --tlsv1.2 -sSf https://raw.githubusercontent.com/gnolang/gno/master/misc/install.sh \
  | sh -s -- --from-source --version v1.8.0
export PATH="$PATH:$HOME/.gno/bin"
export GNOROOT="$HOME/.gno/src"      # needed by gnodev

# 2. This repository's web and e2e dependencies
(cd web && npm ci)
(cd e2e && npm ci && npx playwright install chromium)

# 3. Check it
make test                            # Gno unit tests and filetests
```

Then run the three commands above. If `make test` says it cannot find the standard library, `GNOROOT` is not set.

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
