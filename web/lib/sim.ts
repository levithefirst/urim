// A whole draw played by n simulated phones, with the realm mirrored locally.
// Produces the exact signed calls a real draw sends, in order, so they can be
// replayed by Gno filetests (scripts/gen-vectors.ts) or sent to a chain.
// Attacks are injected as extra or replaced steps.
import {
  Call,
  Identity,
  Phase,
  Signer,
  REASON_SLIP,
  REASON_SLOT,
  b64,
  buildSlip,
  circle,
  drawSeed,
  eq,
  hex,
  newIdentity,
  newSlot,
  onion,
  openSlip,
  peel,
  pickShufflers,
  rosterDigest,
  sha256,
  sign,
} from "./protocol";

export interface Step {
  label: string;
  call: Call;
}

export type Attack =
  | "none"
  | "swap-slot" // Mix1 turn 2: shuffler swaps someone's slot for one it made; victim voids in Check
  | "drop-slip" // Mix1 turn 1: shuffler drops one slip; the realm voids on the spot
  | "dup-slot" // Mix1 turn 3: shuffler duplicates one slot; the realm voids on the spot
  | "dup-slip" // Mix2 turn 3: two slips for one slot; the realm voids on the spot
  | "forge-slip"; // Mix2 turn 3: shuffler replaces a slip with one it wrote; that Santa voids

export interface Sim {
  steps: Step[];
  people: { name: string; id: Identity }[];
  shufflers: number[];
  slots: Uint8Array[]; // circle, if reached
  slotKeys: Signer[]; // each person's slot key, by roster order
  receiverOf: Record<string, string>; // name -> name, if revealed
  extra: Record<string, Call>; // signed calls for negative tests, not in steps
}

const enc = new TextEncoder();
// The salt is empty for the signed test vectors, so they stay reproducible. A demo draw on a
// chain passes a random salt, so its keys and shuffles cannot be guessed from the draw id.
const seedFor = (tag: string, salt = "") => sha256(enc.encode("urim-sim/" + salt + tag));

// Deterministic shuffle for reproducible vectors.
function rng(tag: string, salt = "") {
  let state = seedFor(tag, salt);
  let i = 0;
  return (n: number) => {
    if (i + 4 > state.length) {
      state = sha256(state);
      i = 0;
    }
    const v = new DataView(state.buffer, state.byteOffset + i).getUint32(0);
    i += 4;
    return v % n;
  };
}

export function simulate(names: string[], opts: { drawId?: number; attack?: Attack; mode?: "live" | "async"; title?: string; salt?: string } = {}): Sim {
  const id = opts.drawId ?? 1;
  const salt = opts.salt ?? "";
  const seedFor_ = (tag: string) => seedFor(tag, salt);
  const rng2 = (tag: string) => rng(tag, salt);
  const attack = opts.attack ?? "none";
  const steps: Step[] = [];
  const extra: Record<string, Call> = {};
  const people = names.map((name) => ({ name, id: newIdentity(seedFor_(`${id}/${name}`)) }));
  const nonces = new Map<string, number>();
  const next = (s: Signer) => {
    const k = hex(s.pk);
    const n = (nonces.get(k) ?? 0) + 1;
    nonces.set(k, n);
    return n;
  };
  const org = people[0].id.sign;
  const push = (label: string, call: Call) => steps.push({ label, call });
  const sid = String(id);

  push("create", sign("Create", "Join", [opts.title ?? "Office Crew", "£20", "18 Dec", opts.mode ?? "live", hex(org.pk)], next(org), org));
  for (const p of people) {
    const s = p.id.sign;
    push(`join-${p.name}`, sign("Join", "Join", [sid, p.name, hex(s.pk), hex(p.id.box.pk), hex(p.id.commit)], next(s), s));
  }
  push("lock", sign("Lock", "Join", [sid, hex(org.pk)], next(org), org));
  for (const p of people) {
    const s = p.id.sign;
    push(`ready-${p.name}`, sign("Ready", "Locked", [sid, hex(s.pk), hex(p.id.seed)], next(s), s));
  }

  const n = people.length;
  const seed = drawSeed(
    rosterDigest(people.map((p) => ({ name: p.name, sign: p.id.sign.pk }))),
    people.map((p) => ({ box: p.id.box.pk, commit: p.id.commit, seed: p.id.seed })),
  );
  const shufflers = pickShufflers(seed, n, 0);
  const boxes = shufflers.map((i) => people[i].id.box.pk);
  const sim: Sim = { steps, people, shufflers, slots: [], slotKeys: [], receiverOf: {}, extra };

  // Round one: slots.
  const slots = people.map((p) => newSlot(seedFor_(`${id}/${p.name}/slot`)));
  sim.slotKeys = slots;
  for (const [i, p] of people.entries()) {
    const s = p.id.sign;
    push(`seal1-${p.name}`, sign("Seal", "Seal1", [sid, hex(s.pk), b64(onion(slots[i].pk, boxes))], next(s), s));
  }
  // A negative test: someone who is not the first shuffler (and the organiser) signing a Mix.
  let contents = steps.filter((x) => x.label.startsWith("seal1-")).map((x) => unb(x.call.args[2]));
  const outsider = people.findIndex((_, i) => i !== 0 && i !== shufflers[0]);
  extra["mix-by-wrong-shuffler"] = sign("Mix", "Mix1", [sid, hex(people[outsider].id.sign.pk), contents.map(b64).join(",")], 1000, people[outsider].id.sign);
  extra["mix-by-organiser"] = sign("Mix", "Mix1", [sid, hex(org.pk), contents.map(b64).join(",")], 1000, org);

  for (let t = 0; t < shufflers.length; t++) {
    const who = people[shufflers[t]];
    let out = peel(contents, who.id.box, rng2(`${id}/mix1/${t}`));
    if (attack === "drop-slip" && t === 0) out = out.slice(1);
    if (attack === "swap-slot" && t === 1) out[0] = onion(newSlot(seedFor_("evil")).pk, boxes.slice(t + 1));
    if (attack === "dup-slot" && t === shufflers.length - 1) out[1] = out[0];
    push(`mix1-${t + 1}`, sign("Mix", "Mix1", [sid, hex(who.id.sign.pk), out.map(b64).join(",")], next(who.id.sign), who.id.sign));
    if (attack === "drop-slip" || (attack === "dup-slot" && t === shufflers.length - 1)) return sim;
    contents = out;
  }
  const ring = circle(seed, contents);
  sim.slots = ring;

  // Check: every phone looks for its own slot.
  for (const [i, p] of people.entries()) {
    const s = p.id.sign;
    if (!ring.some((x) => eq(x, slots[i].pk))) {
      push(`void-${p.name}`, sign("Void", "Check", [sid, hex(s.pk), REASON_SLOT], next(s), s));
      return sim;
    }
  }
  for (const p of people) {
    const s = p.id.sign;
    push(`check-${p.name}`, sign("Confirm", "Check", [sid, hex(s.pk)], next(s), s));
  }

  // Round two: slips to Santas.
  for (const [i, p] of people.entries()) {
    const s = p.id.sign;
    const k = ring.findIndex((x) => eq(x, slots[i].pk));
    const item = buildSlip(id, slots[i], ring[(k + n - 1) % n], p.name);
    push(`seal2-${p.name}`, sign("Seal", "Seal2", [sid, hex(s.pk), b64(onion(item, boxes))], next(s), s));
  }
  contents = steps.filter((x) => x.label.startsWith("seal2-")).map((x) => unb(x.call.args[2]));
  for (let t = 0; t < shufflers.length; t++) {
    const who = people[shufflers[t]];
    const out = peel(contents, who.id.box, rng2(`${id}/mix2/${t}`));
    const last = t === shufflers.length - 1;
    if (attack === "dup-slip" && last) out[1] = out[0];
    if (attack === "forge-slip" && last) {
      // Keep the address of out[0], write a slip from a slot the shuffler made up.
      out[0] = buildSlip(id, newSlot(seedFor_("forger")), out[0].slice(0, 32), "Mallory");
    }
    push(`mix2-${t + 1}`, sign("Mix", "Mix2", [sid, hex(who.id.sign.pk), out.map(b64).join(",")], next(who.id.sign), who.id.sign));
    if (attack === "dup-slip" && last) return sim;
    contents = out;
  }

  // Reveal: every phone opens the slip addressed to its slot.
  const bySlot = new Map(contents.map((c) => [hex(c.slice(0, 32)), c.slice(32)]));
  for (const [i, p] of people.entries()) {
    const s = p.id.sign;
    try {
      sim.receiverOf[p.name] = openSlip(id, slots[i], ring, bySlot.get(hex(slots[i].pk))!);
    } catch {
      push(`void-${p.name}`, sign("Void", "Revealed", [sid, hex(s.pk), REASON_SLIP], next(s), s));
      return sim;
    }
  }
  for (const p of people) {
    const s = p.id.sign;
    push(`reveal-${p.name}`, sign("Confirm", "Revealed", [sid, hex(s.pk)], next(s), s));
  }
  return sim;
}

function unb(s: string): Uint8Array {
  return Uint8Array.from(Buffer.from(s, "base64"));
}

export type { Phase };
