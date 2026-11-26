// The phone side of the Urim protocol (docs/PROTOCOL.md). Pure functions over
// libsodium; no network, no storage. Shared by the app, the relay's checks,
// the test-vector generator and the e2e tests, so there is one implementation.
import _sodium from "libsodium-wrappers";
import { sha256 as nobleSha256 } from "@noble/hashes/sha256";

export type Sodium = typeof _sodium;
let S: Sodium;

export async function ready(): Promise<Sodium> {
  await _sodium.ready;
  S = _sodium;
  return S;
}

export const KEY = 32;
export const OVERHEAD = 48; // crypto_box_seal
export const NAME_PAD = 64;
export const SLIP_PLAIN = NAME_PAD + KEY + 64; // padded name, own slot, signature
export const SLIP_SEALED = SLIP_PLAIN + OVERHEAD; // 208
export const SLIP_ITEM = KEY + SLIP_SEALED; // 240, what the last Mix2 turn outputs
export const MAX_NAME = 40;
export const REASON_SLOT = "my slot is missing";
export const REASON_SLIP = "my slip is missing or duplicated";

export type Phase = "Join" | "Locked" | "Seal1" | "Mix1" | "Check" | "Seal2" | "Mix2" | "Revealed" | "Voided";

// ---------- encoding ----------
export const hex = (b: Uint8Array) => S.to_hex(b);
export const unhex = (s: string) => S.from_hex(s);
export const b64 = (b: Uint8Array) => S.to_base64(b, S.base64_variants.ORIGINAL);
export const unb64 = (s: string) => S.from_base64(s, S.base64_variants.ORIGINAL);
const utf8 = (s: string) => new TextEncoder().encode(s);
export const sha256 = (b: Uint8Array): Uint8Array => nobleSha256(b);

export function concat(...parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

function cmp(a: Uint8Array, b: Uint8Array): number {
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] - b[i];
  return a.length - b.length;
}

export const eq = (a: Uint8Array, b: Uint8Array) => cmp(a, b) === 0;
export const fingerprint = (b: Uint8Array) => hex(b.slice(0, 3));

// ---------- signed calls ----------
// The exact bytes the realm verifies (gno/r/urim/auth.gno Message).
export function message(id: number | string, phase: Phase, nonce: number | string, fields: string[]): Uint8Array {
  const sum = hex(sha256(utf8(fields.join("\n"))));
  return utf8(`urim/v1\n${id}\n${phase}\n${sum}\n${nonce}`);
}

export type Fn = "Create" | "Join" | "Lock" | "Ready" | "Seal" | "Mix" | "Confirm" | "Void" | "Relink" | "Expire";

// A call as the realm takes it: MsgCall func + string args.
export interface Call {
  fn: Fn;
  args: string[];
  phase: Phase; // the phase the signature was made for
}

// For each function: how many args, and how to read (draw id, signer, signed fields) from them.
interface Spec {
  argc: number;
  read(a: string[]): { id: string; signer: string; fields: string[]; nonce: string; sig: string };
}
const tail = (a: string[]) => ({ nonce: a[a.length - 2], sig: a[a.length - 1] });
export const SPECS: Record<Exclude<Fn, "Expire">, Spec> = {
  Create: { argc: 7, read: (a) => ({ id: "0", signer: a[4], fields: ["create", ...a.slice(0, 5)], ...tail(a) }) },
  Join: { argc: 7, read: (a) => ({ id: a[0], signer: a[2], fields: ["join", ...a.slice(1, 5)], ...tail(a) }) },
  Lock: { argc: 4, read: (a) => ({ id: a[0], signer: a[1], fields: ["lock"], ...tail(a) }) },
  Ready: { argc: 5, read: (a) => ({ id: a[0], signer: a[1], fields: ["ready", a[2]], ...tail(a) }) },
  Seal: { argc: 5, read: (a) => ({ id: a[0], signer: a[1], fields: ["seal", a[2]], ...tail(a) }) },
  Mix: { argc: 5, read: (a) => ({ id: a[0], signer: a[1], fields: ["mix", a[2]], ...tail(a) }) },
  Confirm: { argc: 4, read: (a) => ({ id: a[0], signer: a[1], fields: ["confirm"], ...tail(a) }) },
  Void: { argc: 5, read: (a) => ({ id: a[0], signer: a[1], fields: ["void", a[2]], ...tail(a) }) },
  Relink: { argc: 5, read: (a) => ({ id: a[0], signer: a[2], fields: ["relink", a[1]], ...tail(a) }) },
};

export interface Signer {
  pk: Uint8Array;
  sk: Uint8Array;
}

// sign builds a complete Call. `body` is every arg before nonce and sig, in
// MsgCall order; the signer's hex key is taken from it by SPECS.
export function sign(fn: Exclude<Fn, "Expire">, phase: Phase, body: string[], nonce: number, who: Signer): Call {
  const spec = SPECS[fn];
  const draft = [...body, String(nonce), ""];
  if (draft.length !== spec.argc) throw new Error(`${fn}: want ${spec.argc - 2} args, got ${body.length}`);
  const r = spec.read(draft);
  if (r.signer !== hex(who.pk)) throw new Error(`${fn}: signer key mismatch`);
  const sig = S.crypto_sign_detached(message(r.id, phase, nonce, r.fields), who.sk);
  draft[draft.length - 1] = hex(sig);
  return { fn, args: draft, phase };
}

// verifyCall checks a call's shape and signature exactly as the realm will.
export function verifyCall(c: Call): string | null {
  if (c.fn === "Expire") return c.args.length === 1 && /^\d{1,12}$/.test(c.args[0]) ? null : "Expire takes a draw id";
  const spec = SPECS[c.fn];
  if (!spec) return "unknown function";
  if (!Array.isArray(c.args) || c.args.length !== spec.argc || c.args.some((x) => typeof x !== "string")) return "wrong arguments";
  const r = spec.read(c.args);
  if (!/^\d{1,12}$/.test(r.id) || !/^\d{1,16}$/.test(r.nonce)) return "bad id or nonce";
  if (!/^[0-9a-f]{64}$/.test(r.signer) || !/^[0-9a-f]{128}$/.test(r.sig)) return "bad key or signature encoding";
  try {
    const ok = S.crypto_sign_verify_detached(unhex(r.sig), message(r.id, c.phase, r.nonce, r.fields), unhex(r.signer));
    return ok ? null : "bad signature";
  } catch {
    return "bad signature";
  }
}

// ---------- identities and slots ----------
export interface Identity {
  sign: Signer; // Ed25519, signs every call
  box: Signer; // X25519, what shufflers are reached with
  seed: Uint8Array; // revealed in Locked
  commit: Uint8Array; // sha256(seed), sent at Join
}

// newIdentity makes fresh keys. Passing `from` makes them deterministic (tests only).
export function newIdentity(from?: Uint8Array): Identity {
  const s1 = from ? sha256(concat(from, utf8("sign"))) : S.randombytes_buf(KEY);
  const s2 = from ? sha256(concat(from, utf8("box"))) : S.randombytes_buf(KEY);
  const seed = from ? sha256(concat(from, utf8("seed"))) : S.randombytes_buf(KEY);
  const sk = S.crypto_sign_seed_keypair(s1);
  const bk = S.crypto_box_seed_keypair(s2);
  return {
    sign: { pk: sk.publicKey, sk: sk.privateKey },
    box: { pk: bk.publicKey, sk: bk.privateKey },
    seed,
    commit: sha256(seed),
  };
}

// A slot is an Ed25519 key: it signs the slip, and its X25519 form opens it.
export function newSlot(from?: Uint8Array): Signer {
  const k = from ? S.crypto_sign_seed_keypair(sha256(concat(from, utf8("slot")))) : S.crypto_sign_keypair();
  return { pk: k.publicKey, sk: k.privateKey };
}

// ---------- onions and shuffles ----------
// onion seals `inner` to the last shuffler first, so shuffler 1 peels first.
export function onion(inner: Uint8Array, shufflerBoxKeys: Uint8Array[]): Uint8Array {
  let c = inner;
  for (let i = shufflerBoxKeys.length - 1; i >= 0; i--) c = S.crypto_box_seal(c, shufflerBoxKeys[i]);
  return c;
}

// peel opens one layer of every item and shuffles. Throws if any item will
// not open, which means someone before us tampered.
export function peel(items: Uint8Array[], box: Signer, rand = (n: number) => S.randombytes_uniform(n)): Uint8Array[] {
  const out = items.map((c) => S.crypto_box_seal_open(c, box.pk, box.sk));
  for (let i = out.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// ---------- realm mirrors (p/hat), used to check and to build vectors ----------
export function circle(seed: Uint8Array, slots: Uint8Array[]): Uint8Array[] {
  return slots
    .map((s) => ({ k: sha256(concat(seed, s)), s }))
    .sort((a, b) => cmp(a.k, b.k))
    .map((x) => x.s);
}

export function pickShufflers(seed: Uint8Array, n: number, exclude: number): number[] {
  const pool: number[] = [];
  for (let i = 0; i < n; i++) if (n <= 4 || i !== exclude) pool.push(i);
  const k = n <= 4 ? pool.length : 3;
  for (let j = 0; j < k; j++) {
    const ctr = new Uint8Array(4);
    new DataView(ctr.buffer).setUint32(0, j);
    const sum = sha256(concat(seed, utf8("pick"), ctr));
    const v = new DataView(sum.buffer, sum.byteOffset).getBigUint64(0);
    const r = j + Number(v % BigInt(pool.length - j));
    [pool[j], pool[r]] = [pool[r], pool[j]];
  }
  return pool.slice(0, k);
}

export function rosterDigest(people: { name: string; sign: Uint8Array }[]): Uint8Array {
  return sha256(concat(...people.flatMap((p) => [utf8(p.name), new Uint8Array([0]), p.sign])));
}

export function drawSeed(roster: Uint8Array, members: { box: Uint8Array; commit: Uint8Array; seed: Uint8Array }[]): Uint8Array {
  return sha256(concat(utf8("hat/seed/v1"), roster, ...members.flatMap((m) => [m.box, m.commit, m.seed])));
}

// ---------- slips ----------
export function padName(name: string): Uint8Array {
  const b = utf8(name);
  if (b.length === 0 || b.length > MAX_NAME) throw new Error("name length");
  const out = new Uint8Array(NAME_PAD);
  out[0] = b.length;
  out.set(b, 1);
  return out;
}

function slipMessage(id: number | string, santa: Uint8Array, mine: Uint8Array, padded: Uint8Array) {
  return concat(utf8(`urim/slip/v1\n${id}\n`), santa, mine, padded);
}

// buildSlip returns the 240-byte item for Seal2: the Santa's slot key, then
// my name, my slot key and my slot's signature, sealed to the Santa's slot.
export function buildSlip(id: number | string, mine: Signer, santaSlot: Uint8Array, name: string): Uint8Array {
  const padded = padName(name);
  const sig = S.crypto_sign_detached(slipMessage(id, santaSlot, mine.pk, padded), mine.sk);
  const sealed = S.crypto_box_seal(concat(padded, mine.pk, sig), S.crypto_sign_ed25519_pk_to_curve25519(santaSlot));
  return concat(santaSlot, sealed);
}

// openSlip opens the slip addressed to my slot and checks it was written by
// the slot after mine in the circle. Returns the name, or throws.
export function openSlip(id: number | string, mine: Signer, circleSlots: Uint8Array[], sealed: Uint8Array): string {
  const plain = S.crypto_box_seal_open(
    sealed,
    S.crypto_sign_ed25519_pk_to_curve25519(mine.pk),
    S.crypto_sign_ed25519_sk_to_curve25519(mine.sk),
  );
  if (plain.length !== SLIP_PLAIN) throw new Error("slip size");
  const padded = plain.slice(0, NAME_PAD);
  const from = plain.slice(NAME_PAD, NAME_PAD + KEY);
  const sig = plain.slice(NAME_PAD + KEY);
  const k = circleSlots.findIndex((s) => eq(s, mine.pk));
  if (k < 0) throw new Error("my slot is not in the circle");
  if (!eq(from, circleSlots[(k + 1) % circleSlots.length])) throw new Error("slip not from the next slot");
  if (!S.crypto_sign_verify_detached(sig, slipMessage(id, mine.pk, from, padded), from)) throw new Error("slip signature");
  const len = padded[0];
  if (len === 0 || len > MAX_NAME) throw new Error("slip name");
  return new TextDecoder("utf-8", { fatal: true }).decode(padded.slice(1, 1 + len));
}
