import { test } from "node:test";
import assert from "node:assert/strict";
import { counterText, restartNote, type PublicDraw } from "./judges";

const draw = (o: Partial<PublicDraw>): PublicDraw => ({
  id: 3, title: "Office Crew", budget: "", date: "", phase: "Join", completed: false, opened: 0, reason: "", next: 0,
  names: ["Ada", "Bea", "Cai", "Dov", "Eli", "Fay"], organiser: "Ada", shufflers: [], fingerprints: [], deadline: 0, ...o,
});

test("the restart note says it cannot finish, then that it expired, from live data", () => {
  const live = restartNote(draw({ deadline: 1798067439 }), 4);
  assert.match(live, /joined by test phones whose keys were thrown away after the run, so it can't finish; it expires on its own on 24 Dec\. See draw #4/);
  assert.match(restartNote(draw({ phase: "Voided", reason: "Mix1 turn 1: step timed out", deadline: 1798067439 }), 4), /expired on its own on 24 Dec/);
  assert.match(restartNote(draw({ phase: "Voided", reason: "Bea: my slot is missing" }), 4), /called off/);
  assert.match(restartNote(draw({ phase: "Revealed", completed: true, opened: 6 }), 4), /finished: 6 of 6/);
});

test("the counter text follows the chain and falls back when it is unreadable", () => {
  assert.equal(counterText({ completed: 3, people: 16, voided: 1 }), "3 draws completed, 16 people, 1 voided");
  assert.equal(counterText(null), "3 draws completed, 16 people, 1 voided");
});
