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
const cfg = serverConfig();
if (!cfg.relayKey) throw new Error("RELAY_KEY is not set (the testnet relay mnemonic). See JUDGES.md.");
const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.DEMO_OUT || resolve(here, "../public/demo/judge-demo.json");
console.log(`chain ${cfg.chainId} at ${cfg.rpc}\nrealm ${cfg.realm}`);

const names = ["Mia", "Noa", "Oli", "Pia"];
const seatName = process.env.DEMO_SEAT || "Noa"; // never the organiser (the first name)
const seatIndex = names.indexOf(seatName);
if (seatIndex < 1) throw new Error(`DEMO_SEAT must be one of ${names.slice(1).join(", ")}`);

const id = (await stats()).draws + 1;
const sim = simulate(names, { drawId: id, title: "Judge Demo", salt: randomBytes(16).toString("hex") });
const t0 = Date.now();
for (const s of sim.steps) {
  const call = await checkCall(s.call);
  const { hash } = await broadcast(call);
  console.log(`${s.label.padEnd(12)} ${call.fn.padEnd(8)} tx ${hash}`);
}
console.log(`draw ${id}: ${sim.steps.length} signed calls in ${((Date.now() - t0) / 1000).toFixed(1)}s`);

const st = await drawState(id);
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
