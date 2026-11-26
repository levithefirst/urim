// The automatic part of a phone: given the public draw state and this
// phone's ticket, decide what (if anything) it must do now, and do it.
// Each action is one signed call. Turns happen without anyone tapping.
"use client";
import type { DrawState } from "./chain";
import {
  Call,
  REASON_SLIP,
  REASON_SLOT,
  SLIP_ITEM,
  b64,
  buildSlip,
  eq,
  hex,
  newSlot,
  onion,
  openSlip,
  peel,
  sign,
  unb64,
  unhex,
  OVERHEAD,
  KEY,
} from "./protocol";
import { Ticket, putTicket, takeNonce } from "./store";

export type Step = "ready" | "seal1" | "mix" | "check" | "void-slot" | "seal2" | "reveal" | "void-slip" | "expire";

export function myIndex(st: DrawState, t: Ticket | undefined): number {
  return t ? st.people.findIndex((p) => p.sign === t.sign.pk) : -1;
}

// Optional local tamper switch, for the demo and the e2e attack run: this
// phone, when it shuffles, cheats. Any participant could do this with their
// own phone anyway; the point is that everyone else's phone catches it.
export function tamperMode(): string | null {
  try {
    return localStorage.getItem("urim:tamper");
  } catch {
    return null;
  }
}

export function nextStep(st: DrawState, t: Ticket | undefined, now = Date.now() / 1000): Step | null {
  const i = myIndex(st, t);
  if (i < 0 || !t) return null;
  const me = st.people[i];
  const terminal = st.phase === "Revealed" || st.phase === "Voided";
  if (!terminal && st.phase !== "Join" && now > st.deadline + 20) return "expire";
  switch (st.phase) {
    case "Locked":
      return me.done ? null : "ready";
    case "Seal1":
      return me.done ? null : "seal1";
    case "Mix1":
    case "Mix2":
      return st.expected === i ? "mix" : null;
    case "Check":
      if (me.done) return null;
      return t.slot && st.slots.includes(t.slot.pk) ? "check" : "void-slot";
    case "Seal2":
      return me.done ? null : "seal2";
    case "Revealed":
      return me.done || st.completed ? null : "reveal";
  }
  return null;
}

const signer = (k: { pk: string; sk: string }) => ({ pk: unhex(k.pk), sk: unhex(k.sk) });

// perform builds and signs the call for a step. It may update the ticket
// (a new slot key, the receiver's name) and saves it before returning.
export async function perform(step: Step, st: DrawState, t: Ticket): Promise<Call> {
  const id = String(st.id);
  const me = signer(t.sign);
  const pub = t.sign.pk;
  const boxes = st.shufflers.map((s) => unhex(st.people[s].box));
  const nonce = () => takeNonce(t);

  switch (step) {
    case "expire":
      return { fn: "Expire", args: [id], phase: st.phase };
    case "ready":
      return sign("Ready", "Locked", [id, pub, t.seed], await nonce(), me);
    case "seal1": {
      // Save the slot key first: without it this phone could never find its slot.
      if (!t.slot) {
        const s = newSlot();
        t.slot = { pk: hex(s.pk), sk: hex(s.sk) };
        await putTicket(t);
      }
      return sign("Seal", "Seal1", [id, pub, b64(onion(unhex(t.slot.pk), boxes))], await nonce(), me);
    }
    case "mix": {
      const round = st.phase === "Mix1" ? 1 : 2;
      const inner = round === 1 ? KEY : SLIP_ITEM;
      const outSize = inner + OVERHEAD * (st.shufflers.length - st.turn - 1);
      const items = st.contents.map(unb64);
      let out = peelLenient(items, signer(t.box), outSize);
      const tamper = tamperMode();
      if (tamper === "swap" && round === 1) out[0] = onion(newSlot().pk, boxes.slice(st.turn + 1)); // a slot that is nobody's
      if (tamper === "drop") out = out.slice(1); // one slip short: the realm voids on the spot
      return sign("Mix", st.phase, [id, pub, out.map(b64).join(",")], await nonce(), me);
    }
    case "check":
      return sign("Confirm", "Check", [id, pub], await nonce(), me);
    case "void-slot":
      return sign("Void", "Check", [id, pub, REASON_SLOT], await nonce(), me);
    case "seal2": {
      const slots = st.slots.map(unhex);
      const k = slots.findIndex((s) => eq(s, unhex(t.slot!.pk)));
      const santa = slots[(k + slots.length - 1) % slots.length];
      const item = buildSlip(st.id, signer(t.slot!), santa, t.name);
      return sign("Seal", "Seal2", [id, pub, b64(onion(item, boxes))], await nonce(), me);
    }
    case "reveal":
    case "void-slip": {
      try {
        const slots = st.slots.map(unhex);
        const k = st.slots.indexOf(t.slot!.pk);
        t.receiver = openSlip(st.id, signer(t.slot!), slots, unb64(st.slips[k]));
        await putTicket(t);
        return sign("Confirm", "Revealed", [id, pub], await nonce(), me);
      } catch {
        return sign("Void", "Revealed", [id, pub, REASON_SLIP], await nonce(), me);
      }
    }
  }
}

// peelLenient peels what it can. An item that will not open was tampered
// with before it reached us; it is passed on as random bytes of the right
// size, so the owner's phone finds its slot missing and voids in public.
function peelLenient(items: Uint8Array[], box: { pk: Uint8Array; sk: Uint8Array }, outSize: number): Uint8Array[] {
  try {
    return peel(items, box);
  } catch {
    const fixed = items.map((c) => {
      try {
        return peel([c], box)[0];
      } catch {
        return crypto.getRandomValues(new Uint8Array(outSize));
      }
    });
    return shuffle(fixed);
  }
}

function shuffle<T>(a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
