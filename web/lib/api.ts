// Browser-side calls to our own server routes: /api/relay (submit a signed
// call) and /api/state (read the chain). Both are stateless.
"use client";
import type { Call } from "./protocol";
import type { DrawState } from "./chain";

export class CallError extends Error {
  constructor(
    message: string,
    public status = 0,
  ) {
    super(message);
  }
}

export async function send(call: Call): Promise<{ hash: string; result?: string }> {
  const res = await fetch("/api/relay", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(call),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new CallError(body.error || `relay said ${res.status}`, res.status);
  return body;
}

export async function fetchState(id: number): Promise<DrawState | null> {
  const res = await fetch(`/api/state/${id}`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw new CallError(`state ${res.status}`, res.status);
  return res.json();
}
