# Judges: verify Urim in 5 minutes

No login, no wallet, no install. Phone or laptop. Everything here ran on the Onyx testnet, and the draws are
our own test runs.

| Time | Do this | You should see |
|---|---|---|
| 10 s | Open **https://urim-gno.vercel.app/judges** | A labelled replay of draw #1 "Office Crew": 6 people, 6 slips opened, revealed 57.7 s after Draw. Phases and checks, with no pairing. If the demo seat is published, also a labelled "Demo seat" showing a real "You're buying for" name from a separate test draw. |
| 30 s | Tap **Draw #1 on gnoweb**, or open [the draw on gnoweb](https://onyx.testnets.gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0:1) | The chain's own page for the same draw: the same six names, phase, turns done, slot fingerprints. Names and checks only. It never says who gives to whom. |
| 1 min | Open **https://urim-gno.vercel.app/judges?view=rig** | A cheat attempt refused, in four steps: a test phone cheated, a phone noticed, the draw was voided, one tap restarted it. |
| 1 min | Open the [voided draw #2](https://onyx.testnets.gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0:2) and the [restart, draw #3](https://onyx.testnets.gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0:3) | #2 says Voided with the reason on chain. #3 is the fresh draw with the same six names. |
| 1 min | Open [the realm page](https://onyx.testnets.gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0) | The counter: 3 draws completed, 16 people, 1 voided. |
| 1 min | Open **https://urim-gno.vercel.app/compare** | The same six names in two columns. A public-seed draw (anyone can read who gives to whom) next to Urim draw #1 (names, phases and checks only). |

## Try it yourself (2 minutes, optional)

1. Open https://urim-gno.vercel.app on your phone. Fill in a group name and your name. Tap **Create draw and get the link**.
2. Open the link in two more browser tabs or phones and join with different names. You need at least 3 people.
3. In the first tab, tap **Draw names**. Each tab ends on a different name. Each name is that phone's own.

## Is `p/hat` reusable?

Yes. A second realm, `r/rolecall`, imports the same `p/hat` package to deal secret Werewolf roles.
[Rolecall game 1](https://onyx.testnets.gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/rolecall/v0:1) is revealed with 4 players on Onyx: gnoweb lists the roles by slot fingerprint, and each
phone finds its own. It is a test run, like the draws above.

## The demo seat (a real name on screen)

Open draws #3 and #5 on gnoweb are earlier test runs whose seat keys were discarded. They expire on their own on Dec 23 to 25 and do not affect the completed counter.

Draw #1 cannot show a name, because each slip opens only with a key that lives on one phone. So `/judges` can
also open **one seat of a separate test draw, "Judge Demo"**, whose key is published on purpose. It is labelled
"Demo seat" on the page, and your browser opens the slip from chain data to show "You're buying for <name>".
If `web/public/demo/judge-demo.json` is missing, or its draw does not check out on the chain, the page shows
the hidden-slip card for draw #1 and says so.

To (re)make the demo draw, from the repo root:

```sh
RELAY_KEY="<testnet relay mnemonic>" \
ONYX_RPC=https://rpc.onyx.testnets.gno.land:443 CHAIN_ID=onyx-1 \
URIM_REALM_PATH=gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0 \
scripts/demo-draw
```

| Env var | Needed | What it is |
|---|---|---|
| `RELAY_KEY` | yes | The funded testnet relay mnemonic. Never commit it. |
| `ONYX_RPC` | yes on Onyx | `https://rpc.onyx.testnets.gno.land:443` (default is local gnodev) |
| `CHAIN_ID` | yes on Onyx | `onyx-1` (default `dev`) |
| `URIM_REALM_PATH` | yes on Onyx | The realm path above (default is the local gnodev realm) |
| `RELAY_ACCOUNTS` | no | How many accounts of the mnemonic to rotate through |
| `DEMO_SEAT` | no | Which seat to publish: `Noa` (default), `Oli`, `Pia`, `Quinn` or `Remi` |
| `DEMO_OUT` | no | Output file (default `web/public/demo/judge-demo.json`) |

It makes 6 fresh random testnet keys (6 people, so exactly 3 shuffle and the organiser does not), runs the draw to reveal through the normal relay path, checks the result
from chain state, and writes only the chosen seat's slot key and the draw number to the JSON file. Commit that
file to publish the seat. Never reuse a real key: these keys are public and open one slip in one test draw.

## What to check

- The replay and gnoweb agree: same names, same phase, same counts.
- Nothing on either page shows a pairing. Only the phone that holds a ticket can open its slip.
- The voided draw (#2) shows the draw is called off in public, with a reason, and nobody learns a pairing.

## What we do not claim

- If all 3 shufflers collude, they can learn the pairs. Any 2 cannot.
- Urim detects tampering and cancels the draw. It cannot prove who cheated.
- The relay can stall a draw (a stall ends in a public void) but cannot forge anyone's move.
- It runs on a testnet. The draws above are our own test runs, not real users.

Code and protocol: [`README.md`](README.md), [`docs/PROTOCOL.md`](docs/PROTOCOL.md), [`docs/SECURITY.md`](docs/SECURITY.md).
