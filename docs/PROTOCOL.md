# Urim draw protocol

Urim draws names for a gift exchange so nobody, not even the organiser, can peek or rig who gets whom, unless all 3 shufflers team up.
This page is the contract between the phones (`web/lib/protocol.ts`), the realm (`gno/r/urim`)
and the reusable hat package (`gno/p/hat`). If the code and this page disagree, that is a bug.

## In plain words

Everyone's phone makes a secret ticket. Three people from the group, picked by the realm and not
by the organiser, each shuffle the hat once, the way you'd pass a hat around a table. The realm
arranges the shuffled tickets in one circle, so no one can ever draw themselves. Then everyone
folds their name so only the person before them in the circle can open it, and the hat goes round
once more. Each phone opens the one slip addressed to it.

Unless all three shufflers team up, nobody can work out who got whom, and that includes the
organiser and me. Every phone checks automatically that its own ticket made it through, so if
anyone tampers with the hat, the draw is called off for everyone.

## Phases

```
Join → Locked → Seal1 → Mix1 (3 turns) → Check → Seal2 → Mix2 (3 turns) → Revealed
  └──────┴────────┴───────┴────────────────┴───────┴────────┴──────────────────┴──→ Voided
```

Every phase, and every single shuffle turn, has a deadline in block time (`time.Now()` in the
realm is the block time). Live draws get 10 minutes per step, async draws 24 hours. The roster
stays open for 14 days. When a deadline passes, anyone may call `Expire` and the draw is voided
with a plain reason ("timed out in Mix1 waiting for shuffler #4"). A Revealed draw has no deadline.

Legal moves live in `p/hat` (`CanMove`): one step forward, or to `Voided` from any phase except a
completed `Revealed`. A one-round hat (used by `r/rolecall`) goes from `Check` straight to `Revealed`.

## Technically, in 8 steps

Keys and boxes are libsodium: Ed25519 (`crypto_sign`), X25519 sealed boxes (`crypto_box_seal`,
48 bytes of overhead per layer). Keys are fresh per draw and per phone, kept in IndexedDB.

1. **Join.** Each browser makes an Ed25519 signing key, an X25519 box key, and a random 32-byte
   seed. It calls `Join(id, name, signPub, boxPub, commit)` where `commit = sha256(seed)`. The realm
   stores the name, both public keys and the commitment. Every state-changing call carries the
   participant's Ed25519 signature over `(draw id, phase, payload hash, nonce)` and the realm
   verifies it itself with `crypto/ed25519.Verify`. Nonces are per key and must strictly increase,
   so a replayed call is rejected. Join is signed too, which proves the phone holds the key.

2. **Lock.** The organiser (the key that signed `Create`) locks the roster, 3 to 30 people. The
   phase becomes `Locked` and every phone checks in with `Ready(seed)`. The realm checks each seed
   against its commitment. When the last seed is in, the draw seed is
   `sha256("hat/seed/v1" ‖ sha256(roster: names and signing keys) ‖ box key ‖ commit ‖ seed, for each member)`,
   and the realm picks the shufflers from it (`hat.PickShufflers`): three distinct people, never the
   organiser, or everyone when there are 3 or 4 people. Because every seed was committed before
   anyone revealed, the organiser cannot grind names or keys to choose the shufflers; the most a
   last phone can do is refuse to check in, which times the draw out in public.

3. **Seal 1.** Each phone makes a fresh slot keypair (Ed25519; its X25519 form is used for boxes)
   and posts an onion: its 32-byte slot public key sealed to shuffler 3, then 2, then 1. All onions
   have the same length (32 + 48 × shufflers), and the realm rejects any other length.

4. **Mix 1.** Shuffler 1 peels one layer off every onion, shuffles, and posts the list; then 2;
   then 3. Only the expected shuffler may act, in order (anyone else is rejected and nothing
   changes, the organiser included). For every turn the realm checks the count is unchanged, every
   item has exactly the expected length, and all items are distinct. A turn that fails those checks
   is not rejected: it **voids** the draw, so the shuffler's own signed transaction is the public
   record. After the last turn the items are distinct 32-byte slot keys. The realm arranges them in
   one circle, sorted by `sha256(draw seed ‖ slot)` (`hat.Circle`), so the last shuffler does not
   choose the order. Slot k gives to slot k+1, wrapping round. One circle of length n ≥ 3 means
   nobody gets themselves. Nothing stored links a slot to a person.

5. **Check.** Every phone looks for its own slot in the list. If it is there, the phone calls
   `Confirm`; when everyone has confirmed, sealing starts again. If it is missing, the phone calls
   `Void(reason: "my slot is missing")`, signed, and the draw is publicly cancelled.

6. **Seal 2.** Each phone finds the slot before its own (its Santa's slot) and writes a slip:
   its name padded to 64 bytes, its own slot key, and an Ed25519 signature by its slot key over
   `"urim/slip/v1" ‖ draw id ‖ santa slot ‖ own slot ‖ padded name` (160 bytes). It seals the slip to
   the Santa's slot (208 bytes), prefixes the Santa's slot key (240 bytes), and onion-seals that
   through the same shufflers.

7. **Mix 2 → Reveal.** The shufflers peel and shuffle as before. After the last turn every item must
   start with a slot key from the circle, and each slot must get exactly one slip; otherwise the draw
   is voided. The realm then holds n (slot, sealed slip) pairs that no one can link to their senders (unless all three shufflers collude),
   and the phase is `Revealed`. Each phone opens the one slip addressed to its slot, checks it came
   from the next slot in the circle (the signature by that slot key, which no shuffler has), and
   shows "You're buying for …". It then calls `Confirm`; when everyone has, the draw counts as
   completed. If the slip will not open or its signature is wrong, the phone calls
   `Void(reason: "my slip is missing or duplicated")`. Void may be called by any participant,
   signed, during Check or after Mix2, until everyone has confirmed.

8. **What's public on gnoweb.** Names, phase, which shuffle turns are done, slot fingerprints (first
   6 hex chars), counts, checks passed, and a tiny public counter (draws completed, people, voided).
   Nothing secret. `Render("")` lists open draws. `Render("<id>")` (the gnoweb URL `…/urim:<id>`)
   shows title, budget note, exchange date, names joined, phase, turns done, slot fingerprints,
   checks passed, and `<gno-button>` links "Join on your phone" and "View in app". The page opens
   with an `#` title and a summary paragraph of 40+ characters, the shape gnoweb (v1.8) lifts into
   `<title>` and the meta description. gnoweb only does that for official and operator pages; any other
   realm's page is titled by its path, so the rich link preview people see in WhatsApp comes from the
   web app's own OG tags (`/d/<id>`), not from gnoweb.

Size limits: at most 30 people, at most 1 KB per blob, names at most 40 bytes.

## Signed messages

Every signed call is verified in the realm. The signed bytes are:

```
urim/v1
<draw id>
<phase name, e.g. Seal1>
<hex sha256 of the payload>
<nonce>
```

joined by `\n`. The payload is the action name followed by the call's own fields, also joined by
`\n`, for example `join\nAda\n<signPub hex>\n<boxPub hex>\n<commit hex>`. Naming the action in the
payload stops a signature for one function being replayed as another. `Create` signs draw id `0`
and phase `Join`. Keys, commitments, seeds and signatures travel as lowercase hex; onions and mix
lists as standard padded base64, with mix items separated by commas.

## Honest limits

- **If all three shufflers collude, they learn the pairings.** Any two of them cannot.
- **Tamper-evident, not tamper-proof.** Tampering is caught and voids the draw, but there is no proof
  of who did it (except a malformed turn, which the realm voids on the spot, under that shuffler's
  signature).
- **Phones must stay open during their turn.** A live draw takes about 2 minutes with everyone
  present. In async mode the app shows a WhatsApp nudge when someone is missing; if they never come
  back, the draw times out and can be restarted with the same people.
- **The relay pays gas and submits user-signed messages.** It cannot forge anything, because the realm
  checks each person's own signature, and it learns nothing the chain does not already show.
- **A participant can always void.** Someone who wants to spoil the draw can claim their slot or slip
  is missing. That cancels the draw; it never reveals a pairing.
