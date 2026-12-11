"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button, Card, Field } from "./ui";
import { plainError } from "@/lib/plain";

export function CreateForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"live" | "async">("live");
  // A ref, not state: two taps in the same frame both see the old state, but
  // they see the same ref, so only the first one sends.
  const sending = useRef(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current) return;
    sending.current = true;
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const { createDraw } = await import("@/lib/actions");
      const id = await createDraw({
        title: String(f.get("title")).trim(),
        budget: String(f.get("budget")).trim(),
        date: String(f.get("date")).trim(),
        mode,
        name: String(f.get("name")).trim(),
      });
      router.push(`/d/${id}`);
    } catch (err) {
      setError(plainError(err));
      setBusy(false);
      sending.current = false;
    }
  }

  return (
    <Card>
      <h2 className="mb-3 text-lg font-semibold">Start a draw</h2>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <Field label="Group name" name="title" required maxLength={60} placeholder="Office Crew" autoComplete="off" />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Budget" name="budget" maxLength={40} placeholder="£20" autoComplete="off" />
          <Field label="Exchange date" name="date" maxLength={24} placeholder="18 Dec" autoComplete="off" />
        </div>
        <Field label="Your name" name="name" required maxLength={40} placeholder="Ada" autoComplete="given-name" hint="You take part too. Letters, numbers, spaces and . - ' only." pattern="[\p{L}\p{N} .'\-]+" />
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-medium">How will you draw?</legend>
          {(
            [
              ["live", "Everyone together now", "About 2 minutes, with everyone's phone open."],
              ["async", "Over a few days", "Each step waits up to a day, and you can nudge slow people."],
            ] as const
          ).map(([v, title, sub]) => (
            <label key={v} className={`flex cursor-pointer gap-3 rounded-xl border p-3 ${mode === v ? "border-accent bg-surface-2" : "border-border-subtle"}`}>
              <input type="radio" name="mode" value={v} checked={mode === v} onChange={() => setMode(v)} className="mt-1 accent-accent" />
              <span>
                <span className="block font-medium">{title}</span>
                <span className="block text-sm text-text-2">{sub}</span>
              </span>
            </label>
          ))}
        </fieldset>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <Button type="submit" disabled={busy}>
          {busy ? "Creating…" : "Create draw and get the link"}
        </Button>
      </form>
    </Card>
  );
}
