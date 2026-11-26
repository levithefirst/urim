// POST /api/relay: submit one participant-signed Urim call.
//
// What it does: checks the call is one of our realm's functions, well formed
// and signed by the participant key it names (the realm checks again), rate
// limits per IP and per draw, signs a MsgCall with the throwaway testnet key
// from RELAY_KEY, broadcasts it to our realm only, and returns the tx hash.
// What it cannot do: sign as a participant, change a call, call any other
// realm or function, or read anything that is not already public on chain.
import { NextRequest, NextResponse } from "next/server";
import { RelayError, broadcast, checkCall, rateLimit, rejectReplay } from "@/lib/relay";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
    const call = await checkCall(await req.json().catch(() => null));
    rateLimit(`ip:${ip}`, 120, 60_000);
    if (call.fn === "Create") rateLimit(`create:${ip}`, 10, 3_600_000);
    else rateLimit(`draw:${call.args[0]}`, 600, 600_000);
    rejectReplay(call);
    const out = await broadcast(call);
    return NextResponse.json({ hash: out.hash, height: out.height, result: out.result });
  } catch (e) {
    const status = e instanceof RelayError ? e.status : 500;
    const error = e instanceof RelayError ? e.message : "relay error";
    if (status === 500) console.error(e);
    return NextResponse.json({ error }, { status });
  }
}
