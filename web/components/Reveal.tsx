"use client";
// The folded slip. It unfolds once (or simply appears, with reduced motion)
// and can be hidden again if someone is looking over your shoulder.
import { Button, Card } from "./ui";

export function Reveal({
  receiver,
  hidden,
  onHide,
  opened,
  total,
  completed,
}: {
  receiver: string;
  hidden: boolean;
  onHide: (hidden: boolean) => void;
  opened: number;
  total: number;
  completed: boolean;
}) {
  return (
    <>
      <div className="flex flex-col items-center py-2" aria-live="polite">
        {hidden ? (
          <div className="flex h-56 w-full max-w-xs items-center justify-center rounded-2xl border border-border-subtle bg-surface-2 text-text-2">
            Your slip is folded away.
          </div>
        ) : (
          <div className="slip w-full max-w-xs">
            <div className="slip-fold rounded-t-2xl border border-b-0 border-border-subtle bg-surface px-6 pb-4 pt-8 text-center shadow-sm">
              <p className="text-sm font-medium text-text-2">You&apos;re buying for</p>
            </div>
            <div className="slip-fold-bottom rounded-b-2xl border border-t-2 border-dashed border-border-subtle bg-surface px-6 pb-8 pt-4 text-center shadow-sm">
              <p className="slip-name text-4xl font-bold text-accent-text" data-testid="receiver">
                {receiver}
              </p>
            </div>
          </div>
        )}
        <p className="sr-only">{hidden ? "Slip hidden" : `You're buying for ${receiver}`}</p>
        <Button kind="secondary" className="mt-4" onClick={() => onHide(!hidden)}>
          {hidden ? "Show my slip" : "Hide"}
        </Button>
      </div>
      <Card>
        <h2 className="font-semibold">Is this right? Your phone checked:</h2>
        <ul className="mt-2 flex flex-col gap-1" data-testid="checks">
          <li className="text-success">✓ your ticket made it through both shuffles</li>
          <li className="text-success">✓ one slip for you, signed by the next ticket in the circle</li>
          <li className="text-success">✓ nobody tampered with the hat</li>
        </ul>
        <p className="mt-3 text-sm text-text-2">
          {completed ? "Every phone has opened its slip. The draw is done." : `${opened} of ${total} phones have opened their slip.`} Only this phone knows who you got.
        </p>
      </Card>
    </>
  );
}
