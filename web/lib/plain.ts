// Plain words for the screens. No raw error bodies, no jargon.

// Heading of the void screen. A tampered hat is a cheat caught. A timeout or
// an unstarted draw is not, so those say what actually happened.
export function voidHeading(reason: string): string {
  if (/timed out|never locked/.test(reason)) return "Draw called off: it ran out of time. Tap to restart.";
  return "Draw called off: cheat caught. Tap to restart.";
}

const RETRY = "Tap to try again.";

// Known realm and relay messages, in plain words. First match wins.
const KNOWN: [RegExp, string][] = [
  [/that name is taken/, "That name is already in this draw. Pick another and tap Join again."],
  [/names may use letters/, "Names can use letters, numbers, spaces and . - ' only."],
  [/already joined|key already in this draw/, "You are already in this draw. Reload the page to carry on."],
  [/roster is full/, "This draw is full."],
  [/need at least 3/, "You need at least 3 people to draw."],
  [/no such draw/, "That draw doesn't exist. Check the link."],
  [/only the organiser/, "Only the person who made the draw can start it."],
  [/not in this draw|unknown member/, "This phone isn't in that draw."],
  [/phase deadline has passed|deadline has not passed/, "That step ran out of time. Reload the page to see where the draw stands."],
  [/replayed|stale nonce|already done|not allowed in this phase|not your shuffle turn|already restarted/, "That step was already done. Reloading to catch up."],
  [/this key already created a draw/, "That draw was already created. Reload the page."],
];

function statusOf(e: unknown): number {
  const s = (e as { status?: unknown } | null)?.status;
  return typeof s === "number" ? s : 0;
}

// plainError turns anything a request can throw into one short sentence with a
// retry hint. It never returns a raw body, a status line or a stack.
export function plainError(e: unknown): string {
  const msg = String((e as { message?: unknown } | null)?.message ?? e ?? "");
  const status = statusOf(e) || Number(msg.match(/\b(?:said|state|status)\s+(\d{3})\b/)?.[1] ?? 0);
  if (/failed to fetch|networkerror|load failed|network request failed|fetch failed|offline|timeout|timed out|aborted/i.test(msg) && !status)
    return `No connection right now. Your draw is safe. Check your signal. ${RETRY}`;
  for (const [re, plain] of KNOWN) if (re.test(msg)) return plain;
  if (status === 429 || /slow down/.test(msg)) return "Too many taps too fast. Wait a few seconds. " + RETRY;
  if (status === 413) return "That was too big to send. Reload the page and try again.";
  if (status === 400 || /bad signature|not a call|unknown phase/.test(msg)) return "That move didn't check out. Reload the page and try again.";
  if (status === 503 || status === 502 || status === 504 || /relay|chain unavailable|busy/.test(msg))
    return "The server that sends moves to the chain is busy. Nothing is lost. Wait a few seconds. " + RETRY;
  return `Something went wrong on our side. Nothing is lost. ${RETRY}`;
}
