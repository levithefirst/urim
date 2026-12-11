// Server-side helpers for /judges and /compare. They read finished draws from
// the realm and keep only what the chain shows publicly: names, phases,
// counts and slot fingerprints. They never touch slips or anything secret.
import { drawState, stats, type DrawState } from "./chain";
import { publicConfig } from "./config";

export interface PublicDraw {
  id: number;
  title: string;
  budget: string;
  date: string;
  phase: DrawState["phase"];
  completed: boolean;
  opened: number;
  reason: string;
  next: number;
  names: string[];
  organiser: string;
  shufflers: string[];
  fingerprints: string[];
  deadline: number; // unix seconds
}

// Reads on a settled draw never change, so a short cache keeps /judges fast.
const cache = new Map<string, { at: number; v: PublicDraw | null }>();

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), ms);
    p.then(
      (v) => (clearTimeout(t), resolve(v)),
      (e) => (clearTimeout(t), reject(e)),
    );
  });
}

export function toPublic(st: DrawState): PublicDraw {
  const organiser = st.people.find((p) => p.sign === st.organiser)?.name ?? "";
  return {
    id: st.id,
    title: st.title,
    budget: st.budget,
    date: st.date,
    phase: st.phase,
    completed: st.completed,
    opened: st.count,
    reason: st.reason,
    next: st.next,
    names: st.people.map((p) => p.name),
    organiser,
    shufflers: st.shufflers.map((i) => st.people[i]?.name).filter(Boolean),
    fingerprints: st.slots.map((s) => s.slice(0, 12)),
    deadline: st.deadline,
  };
}

// Returns null when the draw does not exist, throws when the chain is unreachable.
export async function publicDraw(id: number): Promise<PublicDraw | null> {
  const hit = cache.get(String(id));
  const settled = hit?.v && (hit.v.phase === "Voided" || (hit.v.phase === "Revealed" && hit.v.completed));
  if (hit && Date.now() - hit.at < (settled ? 60_000 : 5_000)) return hit.v;
  const st = await withTimeout(drawState(id), 8_000);
  const v = st ? toPublic(st) : null;
  cache.set(String(id), { at: Date.now(), v });
  return v;
}

export async function tryPublicDraw(id: number): Promise<{ draw: PublicDraw | null; down: boolean }> {
  try {
    return { draw: await publicDraw(id), down: false };
  } catch {
    return { draw: null, down: true };
  }
}

export function gnowebDraw(id?: number): string {
  const c = publicConfig();
  const base = `${c.gnoweb}/${c.realm.replace(/^gno\.land\//, "")}`;
  return id ? `${base}:${id}` : base;
}

// Our own test runs on Onyx. Set in env to point /judges at other draws.
export const JUDGE_DRAWS = {
  replay: Number(process.env.JUDGES_REPLAY_DRAW) || 1,
  voided: Number(process.env.JUDGES_VOID_DRAW) || 2,
  restart: Number(process.env.JUDGES_RESTART_DRAW) || 3,
  full: Number(process.env.JUDGES_FULL_DRAW) || 4, // a full run to reveal (the Judge Demo draw)
  seconds: "57.7",
};

// The restart (draw #3) was joined by test phones whose keys were thrown away,
// so it cannot finish. Read live: it says so until it expires, then says expired.
const lagosDay = (secs: number) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Lagos" }).format(new Date(secs * 1000));

export function restartNote(r: PublicDraw, full: number): string {
  const name = `Draw #${r.id} (the restart)`;
  if (r.phase === "Revealed" && r.completed) return `${name} finished: ${r.opened} of ${r.names.length} slips opened. See draw #${full} for another full run.`;
  if (r.phase === "Voided") {
    if (/timed out/.test(r.reason)) return `${name} expired on its own on ${lagosDay(r.deadline)}. See draw #${full} for a full run to reveal.`;
    return `${name} was called off. See draw #${full} for a full run to reveal.`;
  }
  const day = r.deadline ? lagosDay(r.deadline) : "24 Dec";
  return `${name} was joined by test phones whose keys were thrown away after the run, so it can't finish; it expires on its own on ${day}. See draw #${full} for a full run to reveal.`;
}

// The public counter, read live from the realm. Null when the chain is slow or down.
export async function liveCounter(): Promise<{ completed: number; people: number; voided: number } | null> {
  try {
    const s = await withTimeout(stats(), 8_000);
    return { completed: s.completed, people: s.people, voided: s.voided };
  } catch {
    return null;
  }
}

export function counterText(c: { completed: number; people: number; voided: number } | null): string {
  // Fallback is the last count we verified by hand.
  const x = c ?? { completed: 3, people: 16, voided: 1 };
  return `${x.completed} ${x.completed === 1 ? "draw" : "draws"} completed, ${x.people} people, ${x.voided} voided`;
}
