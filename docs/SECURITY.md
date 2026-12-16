# Security and threat model

The short version of the promise, the Proof Line and the limits is in [`PROMISE.md`](PROMISE.md).

Urim draws names for a gift exchange so nobody, not even the organiser, can peek or rig who gets whom, unless all 3 shufflers team up.
This page says, in plain words, who can learn what, and where the limits are. The protocol itself is in
`docs/PROTOCOL.md`. Urim runs on the Gno.land **testnet** only.

## The people involved

| Who | What they can do | What they can learn |
|---|---|---|
| **A participant** | Join once, take their own steps, void the draw with a signed claim during Check or after the reveal | Their own receiver. Their own slot. Nothing about anyone else's pairing. |
| **The organiser** | Everything a participant can, plus lock the roster | The same as any participant. They cannot pick the shufflers, cannot take a shuffle turn (in groups of 5 or more they are never a shuffler), and cannot see slips. |
| **A shuffler** (3 picked by the realm) | Peel one layer, shuffle, post | Nothing on their own: one shuffler sees only that the items are shuffled. |
| **Two shufflers together** | The same | Still nothing: the third shuffler's shuffle hides the link. |
| **All three shufflers together** | The same | **The pairings.** See limit 1. |
| **The relay** (our Vercel function) | Pay gas, submit calls, refuse to submit | Only what the chain already shows. See "The relay" below. |
| **Anyone reading the chain or gnoweb** | Read | Names, phase, which turns are done, slot fingerprints, counts, checks passed, the public counter. Never a pairing. |

## What is public on gnoweb and on chain

Everything a transaction carries is public on a blockchain, so the design keeps secrets out of it:

- Public: names, signing and box public keys, seed commitments and seeds, the onions and every shuffle
  turn's output (all encrypted), the circle of slot keys and their fingerprints, the sealed slips, phases,
  deadlines, counts, void reasons, and the counter (draws completed, people, voided).
- Never on chain: any secret key, which slot belongs to whom, any opened slip, any pairing.
- `Render` shows a subset of the public data and no pairing. The realm itself never knows a pairing, so it
  cannot leak one.

## What lives only on the phone

Each phone keeps, in IndexedDB on that device only: its Ed25519 signing key, its X25519 box key, its seed,
its slot key, its nonce counter, and after the reveal the name of the person it is buying for. None of these
are ever sent to the relay or to the chain. The optional QR backup is drawn on screen from local data; it is
never uploaded. Anyone who sees that QR can act as you in that draw, and the app says so.

If you clear your browser before the draw ends, the phone loses its ticket: it cannot take its turn, and the
draw times out and can be restarted with the same people.

## Honest limits

1. **If all three shufflers collude, they learn the pairings.** Each shuffler knows their own permutation;
   together they can follow every ticket. Any two of them cannot. Shufflers are picked from the draw seed,
   which every phone contributes to by commit-then-reveal, so the organiser cannot choose them.
2. **Tamper-evident, not tamper-proof.** A shuffler can cheat. If they drop, add, duplicate or resize an
   item, the realm sees it at once and voids the draw, and the shuffler's own signed transaction is the public
   record. If they swap a ticket or forge a slip so the shape still checks out, the victim's phone notices
   (its slot is missing in Check, or its slip's signature is wrong after the reveal) and voids the draw.
   Either way nobody learns a pairing, but in the second case there is no proof of *who* cheated.
3. **Phones must stay open during their turn.** A live draw takes about 2 minutes with everyone present.
   In async mode each step may take up to a day; the app shows a WhatsApp nudge for whoever is missing. If
   a step's deadline passes, anyone can call `Expire` and the draw is voided with a plain reason.
4. **Anyone in the draw can spoil it.** A participant can falsely claim their slot or slip is missing. That
   cancels the draw for everyone. It never reveals a pairing.
5. **The last phone to check in can refuse to.** In the Locked phase the final seed reveal decides the
   shufflers. Whoever reveals last could see the outcome first and decline to reveal; that only times the
   draw out in public, it does not let them choose.
6. **Small groups.** With 3 or 4 people everyone shuffles. With 3 people there is only one possible circle
   shape, so once you know who you are buying for you can work out every pairing. That is the nature of a
   3-person gift exchange, not a leak; groups of 5 or more get the full protection.
7. **The web app is trusted to run the protocol.** The phone code is open source and runs in the browser;
   a compromised build of the web app could misbehave on the phones that load it. People who already use
   Adena can call the realm directly instead.

## The relay

The relay is `web/app/api/relay`. It exists so a normal phone opened from a WhatsApp link needs no wallet.

It **can**: check that a request is one of our realm's functions with the right number of string
arguments; check the participant's Ed25519 signature over exactly the bytes the realm verifies; refuse
calls over size, over rate (per IP and per draw), or already seen; sign a `MsgCall` to our realm path with the
throwaway testnet key from the `RELAY_KEY` secret; broadcast it and return the tx hash (and the function's
return value, which is how Create hands back a draw number).

It **cannot**: sign as any participant (it never sees a participant's secret key; phones send it signed
calls only); change a call (the realm checks each person's own signature over the payload, so any change
fails); call any other realm or function (the realm path comes from server env, the function name from a
fixed list); learn anything the chain does not already show (it sees only what it broadcasts, which becomes
public). What it can do wrong is refuse or delay: that stalls a draw until its deadline, in public. Its
rate-limit and replay caches are per serverless instance; the realm's per-key nonces are the real replay
protection.

The relay key is testnet-only, funded with faucet coins, and lives only in Vercel secrets (and, for local
gnodev, in the gitignored `web/.env.local`). CI runs gitleaks with extra rules for `RELAY_KEY` values and
BIP39-looking phrases.

## Where each check lives

| Check | Where |
|---|---|
| Ed25519 signature over `(draw id, phase, payload hash, nonce)` | realm, `crypto/ed25519.Verify` (`gno/r/urim/auth.gno`); also pre-checked by the relay |
| Replays: strictly increasing nonce per key; one draw per organiser key | realm (`gno/r/urim/urim.gno`) |
| Only the organiser locks; only the expected shuffler mixes, in order | realm + `p/hat` |
| Shufflers picked from the committed-and-revealed seed, organiser excluded (5+ people) | `p/hat` `Ready`, `PickShufflers` |
| Count unchanged, sizes exact, items distinct, one slip per slot | `p/hat` `CheckMix`, `MatchSlips` |
| Circle order fixed by the realm, not the last shuffler | `p/hat` `Circle` |
| My slot is in the circle; my slip opens and is signed by the next slot | the phone (`web/lib/engine.ts`, `openSlip`) |
| Phase deadlines in block time | `p/hat` (`Expire`) |
| Names and text: length, UTF-8, no control or markup characters; escaped in Render | realm (`checkText`, `checkName`, `esc`) |

## Reporting

This is a hackathon project on a testnet. If you find a problem, open an issue on the repository.
