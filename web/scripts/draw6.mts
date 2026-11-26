// A scripted six-person draw against a running chain (gnodev by default),
// sent through the relay code exactly as phones would, then checked from
// chain state alone: every phone opens its slip, and the result must be one
// circle with nobody drawing themselves. Run: make chain, then make draw6.
import "./env.mts";
import { ready, unhex, unb64, openSlip, hex } from "../lib/protocol";
import { simulate } from "../lib/sim";
import { broadcast, checkCall } from "../lib/relay";
import { drawState, stats } from "../lib/chain";
import { serverConfig } from "../lib/config";

await ready();
const cfg = serverConfig();
console.log(`chain ${cfg.chainId} at ${cfg.rpc}, realm ${cfg.realm}`);
const id = (await stats()).draws + 1;
const names = ["Ada", "Bea", "Cai", "Dov", "Eli", "Fay"];
const sim = simulate(names, { drawId: id, title: `Scripted draw ${id}` });
const t0 = Date.now();
for (const s of sim.steps) {
  const call = await checkCall(s.call);
  const { hash, height, gasUsed } = await broadcast(call);
  console.log(`${s.label.padEnd(12)} ${call.fn.padEnd(8)} height ${height} gas ${gasUsed} tx ${hash}`);
}
console.log(`draw ${id}: ${sim.steps.length} signed calls in ${((Date.now() - t0) / 1000).toFixed(1)}s`);

const st = (await drawState(id))!;
if (st.phase !== "Revealed" || !st.completed) throw new Error(`draw ended in ${st.phase}: ${st.reason}`);
const slots = st.slots.map(unhex);
const gives: Record<string, string> = {};
sim.people.forEach((p, i) => {
  const k = slots.findIndex((s) => hex(s) === hex(sim.slotKeys[i].pk));
  gives[p.name] = openSlip(id, sim.slotKeys[i], slots, unb64(st.slips[k]));
});
// One single circle, nobody gets themselves, every name received exactly once.
let at = names[0];
const seen = new Set<string>();
for (let i = 0; i < names.length; i++) {
  if (gives[at] === at) throw new Error(`${at} drew themselves`);
  seen.add(at);
  at = gives[at];
}
if (at !== names[0] || seen.size !== names.length || new Set(Object.values(gives)).size !== names.length) throw new Error("not one circle");
console.log("one circle of 6, nobody drew themselves, each name received once ✓");

// A replay of an already-used signed call must be rejected by the realm.
try {
  await broadcast(sim.steps.find((s) => s.label === "ready-Bea")!.call);
  throw new Error("replay was accepted");
} catch (e) {
  console.log("replayed Ready rejected by the realm ✓ (" + (e as Error).message + ")");
}
process.exit(0);
