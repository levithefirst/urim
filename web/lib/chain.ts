// Reads from the realm through gno-js-client. Server-side: the browser asks
// our /api/state route, which is a stateless window onto the chain.
import { GnoJSONRPCProvider } from "@gnolang/gno-js-client";
import { serverConfig } from "./config";
import type { Phase } from "./protocol";

export interface PersonState {
  name: string;
  sign: string;
  box: string;
  done: boolean;
}

export interface DrawState {
  id: number;
  title: string;
  budget: string;
  date: string;
  live: boolean;
  organiser: string;
  phase: Phase;
  deadline: number;
  turn: number;
  expected: number;
  count: number;
  completed: boolean;
  reason: string;
  next: number;
  seed: string;
  people: PersonState[];
  shufflers: number[];
  contents: string[];
  slots: string[];
  slips: string[];
}

let cached: { rpc: string; p: Promise<GnoJSONRPCProvider> } | null = null;

export function provider(): Promise<GnoJSONRPCProvider> {
  const { rpc } = serverConfig();
  if (!cached || cached.rpc !== rpc) cached = { rpc, p: GnoJSONRPCProvider.create(rpc) };
  return cached.p;
}

// qeval returns a Gno value like `("{...}" string)`; the string literal is
// Go-quoted, which for our printable content is also a JSON string literal.
export function unquoteGnoString(out: string): string {
  const m = out.trim().match(/^\("([\s\S]*)" string\)$/);
  if (!m) throw new Error("unexpected qeval output: " + out.slice(0, 80));
  return JSON.parse(`"${m[1]}"`);
}

async function qeval(expr: string): Promise<string> {
  const p = await provider();
  return unquoteGnoString(await p.evaluateExpression(serverConfig().realm, expr));
}

export async function drawState(id: number): Promise<DrawState | null> {
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  return JSON.parse(await qeval(`State(${id})`));
}

export async function stats(): Promise<{ completed: number; people: number; voided: number; draws: number }> {
  return JSON.parse(await qeval("Stats()"));
}
