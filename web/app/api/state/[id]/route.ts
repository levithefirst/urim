// GET /api/state/:id: the draw's public state, read from the realm. No store.
import { NextResponse } from "next/server";
import { drawState } from "@/lib/chain";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  const id = Number((await ctx.params).id);
  try {
    const st = await drawState(id);
    if (!st) return NextResponse.json({ error: "no such draw" }, { status: 404 });
    return NextResponse.json(st, { headers: { "cache-control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "chain unavailable" }, { status: 503 });
  }
}
