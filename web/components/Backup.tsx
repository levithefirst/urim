"use client";
// Export this phone's ticket as a QR code (and a copyable code), or restore
// one on another device. The backup never leaves the screen: it is drawn
// locally, not uploaded.
import { useState } from "react";
import { exportTicket, importTicket, putTicket, type Ticket } from "@/lib/store";
import { Button, Field } from "./ui";

export function Backup({ ticket }: { ticket: Ticket }) {
  const [qr, setQr] = useState("");
  const [open, setOpen] = useState(false);
  const code = exportTicket(ticket);

  async function show() {
    setOpen(!open);
    if (!qr) {
      const QR = (await import("qrcode")).default;
      setQr(await QR.toDataURL(code, { errorCorrectionLevel: "L", margin: 1, width: 280 }));
    }
  }

  return (
    <details className="rounded-2xl border border-border-subtle bg-surface p-4" open={open} onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
      <summary className="cursor-pointer font-medium" onClick={(e) => (e.preventDefault(), show())}>
        Back up this phone&apos;s ticket
      </summary>
      <p className="mt-2 text-sm text-text-2">
        This QR holds your secret ticket. Anyone who sees it can act as you in this draw, so only use it to move to your own other phone.
      </p>
      {qr && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={qr} alt="QR code backup of your ticket" width={280} height={280} className="mx-auto mt-3 rounded-lg bg-surface" />
      )}
      <Button kind="secondary" className="mt-3 w-full" onClick={() => navigator.clipboard?.writeText(code)}>
        Copy backup code
      </Button>
    </details>
  );
}

export function Restore({ draw, onRestored }: { draw: number; onRestored: (t: Ticket) => void }) {
  const [error, setError] = useState("");
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          const t = importTicket(String(new FormData(e.currentTarget).get("code")));
          if (t.draw !== draw) throw new Error(`That backup is for draw #${t.draw}.`);
          await putTicket(t);
          onRestored(t);
        } catch (err) {
          setError((err as Error).message);
        }
      }}
    >
      <Field label="Backup code" name="code" required placeholder="urim1:…" autoComplete="off" hint="Scan the QR with your camera app and paste the text, or paste the copied code." />
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <Button type="submit" kind="secondary">Restore</Button>
    </form>
  );
}
