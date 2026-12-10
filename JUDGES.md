# Judges: verify Urim in 5 minutes

No login, no wallet, no install. Phone or laptop. Everything here ran on the Onyx testnet, and the draws are
our own test runs.

| Time | Do this | You should see |
|---|---|---|
| 10 s | Open **https://urim-mu.vercel.app/judges** | A labelled replay of draw #1 "Office Crew": 6 people, 6 slips opened, revealed 57.7 s after Draw. Phases, checks, and what one ordinary seat saw. No pairing. |
| 30 s | Tap **Draw #1 on gnoweb**, or open [the draw on gnoweb](https://onyx.testnets.gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0:1) | The chain's own page for the same draw: the same six names, phase, turns done, slot fingerprints. Names and checks only. It never says who gives to whom. |
| 1 min | Open **https://urim-mu.vercel.app/judges?view=rig** | A cheat attempt refused, in four steps: a test phone cheated, a phone noticed, the draw was voided, one tap restarted it. |
| 1 min | Open the [voided draw #2](https://onyx.testnets.gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0:2) and the [restart, draw #3](https://onyx.testnets.gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0:3) | #2 says Voided with the reason on chain. #3 is the fresh draw with the same six names. |
| 1 min | Open [the realm page](https://onyx.testnets.gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0) | The counter: 1 draw completed, 6 people, 1 voided. |
| 1 min | Open **https://urim-mu.vercel.app/compare** | The same six names in two columns. A public-seed draw (anyone can read who gives to whom) next to Urim draw #1 (names, phases and checks only). |

## Try it yourself (2 minutes, optional)

1. Open https://urim-mu.vercel.app on your phone. Fill in a group name and your name. Tap **Create draw and get the link**.
2. Open the link in two more browser tabs or phones and join with different names. You need at least 3 people.
3. In the first tab, tap **Draw names**. Each tab ends on a different name. Each name is that phone's own.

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
