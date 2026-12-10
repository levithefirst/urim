// Plain words for the screens. No raw error bodies, no jargon.

// Heading of the void screen. A tampered hat is a cheat caught. A timeout or
// an unstarted draw is not, so those say what actually happened.
export function voidHeading(reason: string): string {
  if (/timed out|never locked/.test(reason)) return "Draw called off: it ran out of time. Tap to restart.";
  return "Draw called off: cheat caught. Tap to restart.";
}
