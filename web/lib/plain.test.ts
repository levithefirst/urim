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

import { plainError } from "./plain";

const RAW = /<|\{|\}|\b50[234]\b|Failed to fetch|TypeError|urim:|hat:|relay said|\bat .*\.(ts|js)/;

test("network failures become one plain sentence with a retry hint", () => {
  for (const m of ["Failed to fetch", "NetworkError when attempting to fetch resource.", "Load failed"]) {
    const out = plainError(new TypeError(m));
    assert.match(out, /No connection/);
    assert.match(out, /try again/i);
    assert.doesNotMatch(out, RAW);
  }
});

test("relay 503s, with any body, never leak the body", () => {
  for (const m of ["relay busy, try again", "relay said 503", "<html><body>503 Service Unavailable</body></html>", "chain unavailable", "relay key is not configured (RELAY_KEY)"]) {
    const e = Object.assign(new Error(m), { status: 503 });
    const out = plainError(e);
    assert.match(out, /busy/);
    assert.match(out, /try again/i);
    assert.doesNotMatch(out, RAW);
  }
});

test("urim and hat strings are mapped to plain sentences", () => {
  for (const m of [
    "urim: bad signature",
    "urim: that name is taken in this draw",
    "urim: replayed or stale nonce",
    "hat: roster is full",
    "hat: phase deadline has passed",
    "urim: something the realm invents later",
  ]) {
    const out = plainError(new Error(m));
    assert.doesNotMatch(out, RAW, m);
    assert.ok(out.length < 140, m);
  }
  assert.match(plainError(new Error("urim: that name is taken in this draw")), /already in this draw/);
});

test("anything else gets a calm fallback", () => {
  assert.match(plainError(undefined), /Nothing is lost/);
  assert.match(plainError({ weird: true }), /try again/i);
});
