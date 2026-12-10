// The "public-seed draw" shown on /compare. It is an illustration with our own
// code: a seed anyone can read goes in, a single-cycle (Sattolo) shuffle comes
// out, and anyone can rerun it. It is not Yule Circle's data or code.
import { createHash } from "node:crypto";

// Deterministic integers in [0, n) from a seed, one sha256 block at a time.
function* rolls(seed: string) {
  for (let counter = 0; ; counter++) {
    const h = createHash("sha256").update(`${seed}/${counter}`).digest();
    for (let i = 0; i + 4 <= h.length; i += 4) yield h.readUInt32BE(i);
  }
}

// Sattolo's shuffle: always one single cycle, so nobody draws themselves.
export function publicSeedPairs(names: string[], seed: string): [string, string][] {
  const next = names.map((_, i) => i);
  const r = rolls(seed);
  for (let i = names.length - 1; i > 0; i--) {
    const j = r.next().value! % i; // j < i, which is what makes it one cycle
    [next[i], next[j]] = [next[j], next[i]];
  }
  return names.map((n, i) => [n, names[next[i]]]);
}
