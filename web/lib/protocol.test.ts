// node --test via tsx: the phone-side protocol, in isolation.
import { test } from "node:test";
import assert from "node:assert/strict";
import { ready, message, sign, verifyCall, newIdentity, newSlot, onion, peel, buildSlip, openSlip, circle, pickShufflers, hex, KEY, OVERHEAD, SLIP_ITEM } from "./protocol";
import { simulate } from "./sim";

test("signed-message bytes match the realm (pinned in gno/r/urim/urim_test.gno)", async () => {
  await ready();
  const m = new TextDecoder().decode(message(7, "Seal2", 42, ["seal", "QUJD"]));
  assert.equal(m, "urim/v1\n7\nSeal2\nb42d64b3d6564b2ad3b26af2fbc3cd4ec4009f8e2b8afb0057dc8a987f267010\n42");
});

test("a signed call verifies, and any change breaks it", async () => {
  await ready();
  const id = newIdentity();
  const c = sign("Ready", "Locked", ["3", hex(id.sign.pk), hex(id.seed)], 5, id.sign);
  assert.equal(verifyCall(c), null);
  assert.equal(verifyCall({ ...c, phase: "Seal1" }), "bad signature");
  assert.equal(verifyCall({ ...c, args: [...c.args.slice(0, 3), "6", c.args[4]] }), "bad signature");
  assert.equal(verifyCall({ ...c, fn: "Seal" }), "bad signature");
});

test("onions peel layer by layer to the slot key", async () => {
  await ready();
  const shufflers = [newIdentity(), newIdentity(), newIdentity()];
  const slot = newSlot();
  let items = [onion(slot.pk, shufflers.map((s) => s.box.pk))];
  assert.equal(items[0].length, KEY + 3 * OVERHEAD);
  for (const s of shufflers) items = peel(items, s.box);
  assert.deepEqual(items[0], slot.pk);
});

test("a slip opens only for its Santa and only if signed by the next slot", async () => {
  await ready();
  const slots = [newSlot(), newSlot(), newSlot()];
  const ring = slots.map((s) => s.pk);
  const item = buildSlip(1, slots[1], ring[0], "Tomás");
  assert.equal(item.length, SLIP_ITEM);
  assert.equal(openSlip(1, slots[0], ring, item.slice(KEY)), "Tomás");
  assert.throws(() => openSlip(1, slots[2], ring, item.slice(KEY)));
  const forged = buildSlip(1, newSlot(), ring[0], "Mallory");
  assert.throws(() => openSlip(1, slots[0], ring, forged.slice(KEY)), /next slot/);
});

test("simulated draws: one circle for every size from 3 to 12", async () => {
  await ready();
  for (let n = 3; n <= 12; n++) {
    const names = Array.from({ length: n }, (_, i) => `P${i}`);
    const sim = simulate(names);
    const gives = sim.receiverOf;
    assert.equal(Object.keys(gives).length, n);
    let at = names[0];
    const seen = new Set<string>();
    do {
      assert.notEqual(gives[at], at);
      seen.add(at);
      at = gives[at];
    } while (at !== names[0]);
    assert.equal(seen.size, n);
    if (n >= 5) assert.ok(!sim.shufflers.includes(0), "organiser never shuffles in 5+");
  }
  assert.equal(circle(new Uint8Array(32), []).length, 0);
  assert.equal(pickShufflers(new Uint8Array(32), 4, 0).length, 4);
});
