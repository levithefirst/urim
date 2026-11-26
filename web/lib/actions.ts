// Multi-call flows a person starts with one tap: create a draw, join one,
// restart a voided one. Each call is signed on this phone, then relayed.
"use client";
import { send } from "./api";
import { hex, newIdentity, ready, sha256, sign, unhex, type Identity } from "./protocol";
import { Ticket, putTicket, takeNonce } from "./store";

function toTicket(draw: number, name: string, id: Identity, nonce: number): Ticket {
  return {
    v: 1,
    draw,
    name,
    sign: { pk: hex(id.sign.pk), sk: hex(id.sign.sk) },
    box: { pk: hex(id.box.pk), sk: hex(id.box.sk) },
    seed: hex(id.seed),
    nonce,
  };
}

async function join(t: Ticket): Promise<void> {
  const signer = { pk: unhex(t.sign.pk), sk: unhex(t.sign.sk) };
  const commit = hex(sha256(unhex(t.seed)));
  const nonce = await takeNonce(t);
  await send(sign("Join", "Join", [String(t.draw), t.name, t.sign.pk, t.box.pk, commit], nonce, signer));
}

export interface NewDraw {
  title: string;
  budget: string;
  date: string;
  mode: "live" | "async";
  name: string;
}

// createDraw: the organiser's key signs Create, then the same key joins.
export async function createDraw(d: NewDraw): Promise<number> {
  await ready();
  const id = newIdentity();
  const res = await send(sign("Create", "Join", [d.title, d.budget, d.date, d.mode, hex(id.sign.pk)], 1, id.sign));
  const draw = Number(res.result?.match(/^\((\d+) int64\)/)?.[1]);
  if (!draw) throw new Error("The chain did not return a draw number.");
  const t = toTicket(draw, d.name, id, 1);
  await putTicket(t);
  await join(t);
  return draw;
}

export async function joinDraw(draw: number, name: string): Promise<Ticket> {
  await ready();
  const t = toTicket(draw, name, newIdentity(), 0);
  await putTicket(t);
  await join(t);
  return t;
}

// restartDraw opens a fresh draw with the same details and points the voided
// one at it, so everyone else's phone offers to join with one tap.
export async function restartDraw(old: { id: number; title: string; budget: string; date: string; live: boolean }, mine: Ticket): Promise<number> {
  const draw = await createDraw({ title: old.title, budget: old.budget, date: old.date, mode: old.live ? "live" : "async", name: mine.name });
  const signer = { pk: unhex(mine.sign.pk), sk: unhex(mine.sign.sk) };
  await send(sign("Relink", "Voided", [String(old.id), String(draw), mine.sign.pk], await takeNonce(mine), signer)).catch(() => {
    // Someone else restarted first; their fresh draw is linked instead.
  });
  return draw;
}
