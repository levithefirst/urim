import { test } from "node:test";
import assert from "node:assert/strict";
import { voidHeading } from "./plain";

test("a tampered hat says cheat caught, with a restart hint", () => {
  assert.equal(voidHeading("Bea: my slot is missing"), "Draw called off: cheat caught. Tap to restart.");
  assert.equal(voidHeading("urim: bad signature"), "Draw called off: cheat caught. Tap to restart.");
});

test("a timeout does not claim a cheat", () => {
  assert.match(voidHeading("step timed out"), /ran out of time/);
  assert.doesNotMatch(voidHeading("draw never locked"), /cheat/);
});
