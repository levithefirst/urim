"use client";
// A short walk through the phases of a finished draw. The page already shows
// the result; this only replays how it got there, one phase at a time.
import { useEffect, useRef, useState } from "react";
import { Button } from "./ui";

export interface Phase {
  name: string;
  plain: string;
  chain: string;
}

export function Replay({ phases }: { phases: Phase[] }) {
  const [at, setAt] = useState(phases.length); // all done on first paint
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => void (timer.current && clearInterval(timer.current)), []);

  function play() {
    if (timer.current) clearInterval(timer.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAt(phases.length);
      return;
    }
    setAt(0);
    let i = 0;
    timer.current = setInterval(() => {
      i += 1;
      setAt(i);
      if (i >= phases.length && timer.current) clearInterval(timer.current);
    }, 600);
  }

  return (
    <div>
      <ol className="flex flex-col gap-2" aria-label="Phases of draw">
        {phases.map((p, i) => {
          const state = i < at ? "done" : i === at ? "now" : "next";
          return (
            <li
              key={p.name}
              data-state={state}
              className={`rounded-xl border p-3 transition-opacity ${state === "next" ? "border-border-subtle opacity-40" : "border-border-subtle bg-surface-2"}`}
            >
              <p className="flex items-center gap-2 font-semibold">
                <span aria-hidden className={state === "done" ? "text-success" : "text-accent-text"}>
                  {state === "done" ? "✓" : "•"}
                </span>
                <span className="min-w-0 break-words">{p.name}</span>
              </p>
              <p className="mt-1 break-words text-sm">{p.plain}</p>
              <p className="mt-1 break-words text-xs text-text-2">On chain: {p.chain}</p>
            </li>
          );
        })}
      </ol>
      <Button kind="secondary" className="mt-3 w-full" onClick={play}>
        Replay the phases (about 5 seconds)
      </Button>
    </div>
  );
}
