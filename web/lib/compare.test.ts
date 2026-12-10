import { test } from "node:test";
import assert from "node:assert/strict";
import { publicSeedPairs } from "./compare";

const NAMES = ["Ada", "Bea", "Cai", "Dov", "Eli", "Fay"];

test("anyone who has the seed gets the same pairs", () => {
  assert.deepEqual(publicSeedPairs(NAMES, "x"), publicSeedPairs(NAMES, "x"));
});

test("nobody draws themselves, each name is received once, and it is one circle", () => {
  for (const seed of ["a", "b", "christmas", "2026", "zzz", "q1", "q2", "q3"]) {
    const gives = Object.fromEntries(publicSeedPairs(NAMES, seed));
    assert.equal(new Set(Object.values(gives)).size, NAMES.length);
    for (const [g, r] of Object.entries(gives)) assert.notEqual(g, r);
    let at = NAMES[0];
    for (let i = 1; i < NAMES.length; i++) {
      at = gives[at];
      assert.notEqual(at, NAMES[0], "circle closed early");
    }
    assert.equal(gives[at], NAMES[0]);
  }
});
