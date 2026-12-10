import { test } from "node:test";
import assert from "node:assert/strict";
import { restartStatus, type PublicDraw } from "./judges";

const draw = (o: Partial<PublicDraw>): PublicDraw => ({
  id: 3, title: "Office Crew", budget: "", date: "", phase: "Join", completed: false, opened: 0, reason: "", next: 0,
  names: ["Ada", "Bea", "Cai", "Dov", "Eli", "Fay"], organiser: "Ada", shufflers: [], fingerprints: [], ...o,
});

test("the restarted draw's status follows the chain", () => {
  assert.equal(restartStatus(draw({})), "waiting in the lobby");
  assert.equal(restartStatus(draw({ phase: "Mix1" })), "in progress (Mix1)");
  assert.equal(restartStatus(draw({ phase: "Revealed", completed: true, opened: 6 })), "finished, 6 of 6 slips opened");
  assert.equal(restartStatus(draw({ phase: "Voided" })), "called off too");
});
