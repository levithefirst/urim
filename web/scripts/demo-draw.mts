// Makes the "Judge Demo" draw: a small TESTNET-ONLY draw run to reveal through
// the normal relay path, then publishes ONE seat's keys so /judges can show what
// a phone shows. Seat keys are freshly generated here and are published on
// purpose; they open one slip in one test draw and nothing else.
//
//   scripts/demo-draw                 (from the repo root)
//
// Env (read from the shell, or from web/.env.local): ONYX_RPC, CHAIN_ID,
// URIM_REALM_PATH, RELAY_KEY (the testnet relay mnemonic, never committed),
// optional RELAY_ACCOUNTS. Optional: DEMO_OUT (output file), DEMO_SEAT (name).
import "./env.mts";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ready, unhex, unb64, openSlip, hex } from "../lib/protocol";
import { simulate } from "../lib/sim";
import { broadcast, checkCall } from "../lib/relay";
import { drawState, stats } from "../lib/chain";
import { serverConfig } from "../lib/config";
import { randomBytes } from "node:crypto";

await ready();

// The Onyx RPC sometimes drops connections (ECONNRESET / socket hang up).
// Reads are retried freely. A broadcast that fails on the network may still
// have landed, so before resending it we re-read the chain: if this draw's
// state changed since just before the send, the call landed and we move on;
// only if nothing changed do we send it again (so Create is never doubled).
const NET = /socket hang up|ECONNRESET|ETIMEDOUT|ECONNREFUSED|EAI_AGAIN|ENOTFOUND|EPIPE|network|fetch failed|timeout|503|502|504/i;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const isNet = (e: unknown) =>
  NET.test(String((e as Error)?.message ?? e)) || NET.test(String((e as { cause?: unknown })?.cause ?? ""));

async function readRetry<T>(what: string, fn: () => Promise<T>): Promise<T> {
  for (let i = 0; ; i++) {
    try {
      return await fn();
    } catch (e) {
      if (i >= 6 || !isNet(e)) throw e;
      console.log("  " + what + ": network error, retrying (" + (i + 1) + ")");
      await sleep(2500);
    }
  }
}

async function snapshot(id: number): Promise<string> {
  const s = await readRetry("stats", stats);
  const st = await readRetry("state", () => drawState(id));
  return JSON.stringify({ draws: s.draws, st });
}

async function sendStep(label: string, call: Parameters<typeof broadcast>[0], id: number): Promise<string> {
  const before = await snapshot(id);
  let unreadable = 0;
  for (let i = 0; ; i++) {
    try {
      return (await broadcast(call)).hash;
    } catch (e) {
      if (i >= 6 || !isNet(e)) throw e;
      console.log("  " + label + ": network error on send, checking the chain (" + (i + 1) + ")");
      await sleep(2500);
      let after: string | null = null;
      try {
        after = await snapshot(id);
      } catch {
        after = null; // chain unreadable: do not resend blindly
      }
      if (after === null) {
        if (unreadable++ >= 6) throw e;
        i--;
        continue;
      }
      if (after !== before) {
        console.log("  " + label + ": landed anyway");
        return "(landed; response lost)";
      }
    }
  }
}
const cfg = serverConfig();
if (!cfg.relayKey) throw new Error("RELAY_KEY is not set (the testnet relay mnemonic). See JUDGES.md.");
const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.DEMO_OUT || resolve(here, "../public/demo/judge-demo.json");
console.log(`chain ${cfg.chainId} at ${cfg.rpc}\nrealm ${cfg.realm}`);

// 6 people, so exactly 3 shuffle and the organiser (Mia) is not a shuffler.
const names = ["Mia", "Noa", "Oli", "Pia", "Quinn", "Remi"];
const seatName = process.env.DEMO_SEAT || "Noa"; // never the organiser (the first name)
const seatIndex = names.indexOf(seatName);
if (seatIndex < 1) throw new Error(`DEMO_SEAT must be one of ${names.slice(1).join(", ")}`);

const id = (await readRetry("stats", stats)).draws + 1;
const sim = simulate(names, { drawId: id, title: "Judge Demo", salt: randomBytes(16).toString("hex") });
const t0 = Date.now();
for (const s of sim.steps) {
  const call = await checkCall(s.call);
  const hash = await sendStep(s.label, call, id);
  console.log(`${s.label.padEnd(12)} ${call.fn.padEnd(8)} tx ${hash}`);
}
console.log(`draw ${id}: ${sim.steps.length} signed calls in ${((Date.now() - t0) / 1000).toFixed(1)}s`);

const st = await readRetry("state", () => drawState(id));
if (!st || st.title !== "Judge Demo") throw new Error(`draw ${id} is not the Judge Demo draw (someone else drew at the same time? run again)`);
if (st.phase !== "Revealed" || !st.completed) throw new Error(`draw ended in ${st.phase}: ${st.reason}`);

// Open the chosen seat's slip from chain state, exactly as its phone would.
const slots = st.slots.map(unhex);
const mine = sim.slotKeys[seatIndex];
const k = slots.findIndex((s) => hex(s) === hex(mine.pk));
const receiver = openSlip(id, mine, slots, unb64(st.slips[k]));
if (receiver === seatName || !names.includes(receiver)) throw new Error("bad result");

const me = sim.people[seatIndex].id;
mkdirSync(dirname(out), { recursive: true });
writeFileSync(
  out,
  JSON.stringify(
    {
      note: "TESTNET ONLY. This key is published on purpose for the Judge Demo draw, so a judge can see what a phone sees. It opens one slip.",
      chainId: cfg.chainId,
      realm: cfg.realm,
      draw: id,
      title: "Judge Demo",
      seat: { name: seatName, sign: { pk: hex(me.sign.pk) }, slot: { pk: hex(mine.pk), sk: hex(mine.sk) } },
    },
    null,
    2,
  ) + "\n",
);
console.log(`\nDemo draw #${id} revealed. ${seatName} is buying for ${receiver} (only ${seatName}'s published key shows that).`);
console.log(`Seat key written to ${out}. Commit it to publish it.`);
process.exit(0);
