"use client";
// DEMO seat. If web/public/demo/judge-demo.json exists and matches a revealed
// "Judge Demo" draw on this chain, open that one seat with its published key
// and show the real "You're buying for" result. Anything that does not check
// out renders nothing, and the page falls back to the hidden-slip card.
import { useEffect, useState } from "react";
import type { PublicConfig } from "@/lib/config";
import { fetchState } from "@/lib/api";
import { Card } from "./ui";

interface DemoFile {
  chainId: string;
  realm: string;
  draw: number;
  title: string;
  seat: { name: string; slot: { pk: string; sk: string } };
}

export interface DemoResult {
  draw: number;
  seat: string;
  receiver: string;
  people: number;
}

// Pure check, so it can be tested without a browser: does this file describe
// a finished Judge Demo draw on this chain, and does its key open a slip?
export async function openDemo(file: DemoFile, config: Pick<PublicConfig, "chainId" | "realm">, load = fetchState): Promise<DemoResult | null> {
  if (!file || file.chainId !== config.chainId || file.realm !== config.realm || !Number.isSafeInteger(file.draw)) return null;
  const st = await load(file.draw);
  if (!st || st.title !== "Judge Demo" || st.phase !== "Revealed" || !st.completed) return null;
  const { ready, unhex, unb64, openSlip } = await import("@/lib/protocol");
  await ready();
  const k = st.slots.indexOf(file.seat.slot.pk);
  if (k < 0) return null;
  try {
    const receiver = openSlip(st.id, { pk: unhex(file.seat.slot.pk), sk: unhex(file.seat.slot.sk) }, st.slots.map(unhex), unb64(st.slips[k]));
    if (receiver === file.seat.name || !st.people.some((p) => p.name === receiver)) return null;
    return { draw: st.id, seat: file.seat.name, receiver, people: st.people.length };
  } catch {
    return null;
  }
}

export function DemoSeat({ config }: { config: PublicConfig }) {
  const [res, setRes] = useState<DemoResult | null>(null);
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const r = await fetch("/demo/judge-demo.json", { cache: "no-store" });
        if (!r.ok || !(r.headers.get("content-type") ?? "").includes("json")) return;
        const out = await openDemo(await r.json(), config);
        if (live) setRes(out);
      } catch {
        // No demo file, or the chain is slow: the hidden-slip card below still tells the story.
      }
    })();
    return () => {
      live = false;
    };
  }, [config]);
  if (!res) return null;
  const gnoweb = `${config.gnoweb}/${config.realm.replace(/^gno\.land\//, "")}:${res.draw}`;
  return (
    <Card>
      <p className="inline-block rounded-full bg-surface-2 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent-text">Demo seat</p>
      <h2 className="mt-2 text-lg font-semibold">What a phone sees</h2>
      <p className="mt-1 text-sm text-text-2" data-testid="demo-label">
        Demo seat. This key is published on purpose for this test draw only, so you can see what a phone sees.
      </p>
      <div className="mt-3 rounded-2xl border border-border-subtle bg-surface-2 p-4 text-center">
        <p className="text-sm font-medium text-text-2">{res.seat}, you&apos;re buying for</p>
        <p className="mt-1 break-words text-4xl font-bold text-accent-text" data-testid="demo-receiver">
          {res.receiver}
        </p>
      </div>
      <p className="mt-3 text-sm text-text-2">
        Judge Demo, draw #{res.draw}, {res.people} seats, a separate test draw. Your browser just opened {res.seat}&apos;s slip from chain data with that published key. Other seats stay private.
      </p>
      <p className="mt-2 text-sm">
        <a className="text-accent-text underline underline-offset-4" href={gnoweb} target="_blank" rel="noopener noreferrer">
          Draw #{res.draw} on gnoweb
        </a>
      </p>
    </Card>
  );
}
