# The promise, the Proof Line and the limits

One place for the words we repeat in the README, on `/judges` and in the submission copy. If one changes,
change them all. Last checked 10 Dec 2026.

## The promise (one sentence)

Draw names for a gift exchange online so nobody, not even the organiser, can peek or rig who gets whom, unless all 3 shufflers team up.

Short form for a headline: *A gift exchange the organiser can't peek at.*

## Built as

Built as a Gno.land realm (`r/urim`, using the reusable package `p/hat`), live on the Onyx testnet. No app,
no wallet, no sign-up: a phone opens a link, and each phone shows only its own one name.

## Proof Line

3 draws completed · 16 people · 1 cheat caught · all on the Onyx testnet. These are our own test runs.

- Draw #1 "Office Crew": 6 people, revealed 57.7 s after Draw. [On gnoweb](https://onyx.testnets.gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0:1) · [replay](https://urim-gno.vercel.app/judges)
- Cheat run: draw #2 was voided, then restarted as draw #3. [#2](https://onyx.testnets.gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0:2) · [#3](https://onyx.testnets.gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0:3) · [story](https://urim-gno.vercel.app/judges?view=rig)
- The realm's own counter reads: 3 draws completed, 16 people, 1 voided.

"1 cheat caught" means the one voided draw above, which we staged on purpose.

## What Urim promises, and what we don't claim

| What Urim promises | What we don't claim |
|---|---|
| Nobody can see who gives to whom, unless all 3 shufflers team up: not the organiser, not other members, not the chain page, not the relay. | If all 3 shufflers collude, they could learn the pairs. Any 2 cannot. |
| A shuffler who tampers is caught by a phone, and the draw is called off for everyone, in public. | Urim detects tampering. It can't prove who cheated. |
| Nobody draws themselves. The names form one circle. | With 3 people there is only one possible circle. Groups of 5+ get the full protection. |
| The relay can't forge a move: the realm checks each person's own signature. | The relay can stall a draw. A stall ends in a public void, not a wrong result. |
| Everything runs on a Gno.land realm you can read on gnoweb. | It runs on a testnet. The draws shown are our own test runs. |

**Who gets blamed.** If a mix turn is bad (wrong count or size, a duplicate), the realm voids the draw itself.
The "Why" line on gnoweb names the turn (for example "Mix1 turn 2"), and the People list on gnoweb marks which
person is shuffler 2, so you can see whose turn it was. (The transaction's sender is the relay, which pays for
every move, so the turn and the People list are what name the shuffler.) If a phone raises the void, for
example "Bea: my slot is missing", the reason names the reporter, not the cheater. When a cheat keeps the
hat's shape, nobody can be named.

## Who can see the pairs?

See the table in the [README](../README.md#who-can-see-the-pairs). Sources are each tool's own pages.
Urim: nobody, unless all 3 shufflers team up.

More detail: [`SECURITY.md`](SECURITY.md), [`PROTOCOL.md`](PROTOCOL.md).
