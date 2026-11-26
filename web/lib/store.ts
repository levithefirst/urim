// What this phone holds for each draw: its keys, its slot, its nonce, and
// (after the reveal) who it is buying for. Kept in IndexedDB on this device
// only. Nothing here is ever sent anywhere; the backup QR is shown, not uploaded.
"use client";

export interface Keypair {
  pk: string; // hex
  sk: string; // hex
}

export interface Ticket {
  v: 1;
  draw: number;
  name: string;
  sign: Keypair;
  box: Keypair;
  seed: string;
  slot?: Keypair;
  nonce: number;
  receiver?: string;
  hidden?: boolean;
}

const DB = "urim";
const STORE = "tickets";
const memory = new Map<number, Ticket>();

function open(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "draw" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
  const db = await open();
  if (!db) return undefined;
  return new Promise((resolve, reject) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getTicket(draw: number): Promise<Ticket | undefined> {
  return (await tx<Ticket>("readonly", (s) => s.get(draw))) ?? memory.get(draw);
}

export async function putTicket(t: Ticket): Promise<void> {
  memory.set(t.draw, t);
  await tx("readwrite", (s) => s.put(t));
}

export async function allTickets(): Promise<Ticket[]> {
  return ((await tx<Ticket[]>("readonly", (s) => s.getAll())) ?? [...memory.values()]).sort((a, b) => b.draw - a.draw);
}

// Every signed call takes the next nonce; it is saved before the call is sent.
export async function takeNonce(t: Ticket): Promise<number> {
  t.nonce += 1;
  await putTicket(t);
  return t.nonce;
}

export function exportTicket(t: Ticket): string {
  return "urim1:" + btoa(JSON.stringify(t));
}

export function importTicket(text: string): Ticket {
  const raw = text.trim();
  if (!raw.startsWith("urim1:")) throw new Error("That is not an Urim backup.");
  const t = JSON.parse(atob(raw.slice(6))) as Ticket;
  if (t.v !== 1 || !Number.isInteger(t.draw) || !t.sign?.sk || !t.box?.sk) throw new Error("That backup is damaged.");
  return t;
}
