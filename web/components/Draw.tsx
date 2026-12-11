"use client";
// One draw, as one phone sees it. Polls the chain through /api/state, and
// when it is this phone's turn, signs and sends the step on its own.
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { DrawState } from "@/lib/chain";
import type { PublicConfig } from "@/lib/config";
import { fetchState, send } from "@/lib/api";
import { getTicket, putTicket, type Ticket } from "@/lib/store";
import { Button, Card, Field, LinkButton } from "./ui";
import { Reveal } from "./Reveal";
import { Backup, Restore } from "./Backup";
import { plainError, voidHeading } from "@/lib/plain";

const STEPS = ["Check in", "Tickets", "Shuffle", "Check", "Fold", "Shuffle", "Open"];
const STEP_OF: Record<string, number> = { Locked: 0, Seal1: 1, Mix1: 2, Check: 3, Seal2: 4, Mix2: 5, Revealed: 6 };

export function Draw({ id, config }: { id: number; config: PublicConfig }) {
  const router = useRouter();
  const query = useSearchParams();
  const [st, setSt] = useState<DrawState | null | undefined>(undefined);
  const [ticket, setTicket] = useState<Ticket | undefined>();
  const [loaded, setLoaded] = useState(false);
  const [working, setWorking] = useState<string>("");
  const [error, setError] = useState("");
  const busy = useRef(false);
  const lastTry = useRef({ key: "", at: 0 });
  const netError = useRef(false);

  const refresh = useCallback(async () => {
    try {
      const next = await fetchState(id);
      setSt(next);
      // A voided draw has its own screen; an old step error would only confuse.
      if (next?.phase === "Voided" || netError.current) setError("");
      netError.current = false;
    } catch (e) {
      netError.current = true;
      setError(plainError(e).replace(/ Tap to try again\.$/, " Retrying on its own."));
    }
  }, [id]);

  useEffect(() => {
    getTicket(id).then((t) => {
      setTicket(t);
      setLoaded(true);
    });
    refresh();
  }, [id, refresh]);

  // Poll faster while a draw is running and someone may need to act.
  useEffect(() => {
    if (st === null) return;
    const settled = st && (st.phase === "Voided" || (st.phase === "Revealed" && st.completed));
    const ms = !st ? 2000 : settled ? 15000 : st.phase === "Join" ? 4000 : 1500;
    const h = setInterval(refresh, ms);
    return () => clearInterval(h);
  }, [st, refresh]);

  // The engine: do this phone's step, if it has one.
  useEffect(() => {
    if (!st || !ticket || busy.current) return;
    (async () => {
      const { nextStep, perform } = await import("@/lib/engine");
      const { ready } = await import("@/lib/protocol");
      await ready();
      const step = nextStep(st, ticket);
      if (!step) return;
      const key = `${st.phase}/${st.turn}/${step}`;
      if (lastTry.current.key === key && Date.now() - lastTry.current.at < 4000) return;
      lastTry.current = { key, at: Date.now() };
      busy.current = true;
      setWorking(step);
      try {
        const call = await perform(step, st, ticket);
        setTicket({ ...ticket });
        await send(call);
        setError("");
      } catch (e) {
        const msg = (e as Error).message;
        // A step another phone already finished, or a stale view: just re-read.
        if (!/replayed|not allowed in this phase|already done|not your shuffle turn|deadline has not passed/.test(msg)) {
          netError.current = false;
          setError(plainError(e).replace(/ Tap to try again\.$/, " This phone will try again on its own."));
        }
      } finally {
        busy.current = false;
        setWorking("");
        refresh();
      }
    })();
  }, [st, ticket, refresh]);

  if (st === undefined || !loaded) return <Card>Loading the draw…</Card>;
  if (st === null)
    return (
      <Card>
        <h1 className="text-xl font-semibold">No draw #{id}</h1>
        <p className="mt-2 text-text-2">Check the link, or start a new draw.</p>
        <div className="mt-4">
          <LinkButton href="/">Start a draw</LinkButton>
        </div>
      </Card>
    );

  const me = ticket ? st.people.findIndex((p) => p.sign === ticket.sign.pk) : -1;
  const joined = me >= 0;
  const isOrganiser = joined && st.organiser === ticket!.sign.pk;
  const link = `${config.origin}/d/${st.id}`;
  const shareText = `Urim: Secret Santa for ${st.title}. ${st.people.length} joined. The organiser can't peek. Join here: ${link}`;

  return (
    <main className="flex flex-1 flex-col gap-4" data-phase={st.phase}>
      <div>
        <p className="text-sm font-medium text-accent-text">Secret Santa · draw #{st.id}</p>
        <h1 className="font-display text-4xl font-extrabold leading-tight">{st.title}</h1>
        <p className="mt-1 text-sm text-text-2">
          {[st.budget && `Budget ${st.budget}`, st.date && `Exchange ${st.date}`, st.live ? "Live draw" : "Over a few days"].filter(Boolean).join(" · ")}
        </p>
      </div>

      {error && st.phase !== "Voided" && (
        <p role="alert" className="rounded-xl border border-border-subtle bg-surface-2 p-3 text-sm text-danger">
          {error}
        </p>
      )}

      {st.phase === "Join" && !joined && <JoinCard st={st} prefill={query.get("name") ?? ""} onJoined={(t) => (setTicket(t), refresh())} />}
      {st.phase !== "Join" && !joined && st.phase !== "Voided" && (
        <Card>
          <p>This draw has already started. Only the {st.people.length} people who joined can take part.</p>
        </Card>
      )}
      {st.phase !== "Join" && !joined && (
        <p className="text-center text-sm">
          <a className="text-accent-text underline underline-offset-4" href={`/judges?draw=${st.id}`}>
            See how this draw played out
          </a>
        </p>
      )}

      {st.phase === "Join" && joined && (
        <WaitingRoom st={st} me={me} isOrganiser={isOrganiser} ticket={ticket!} shareText={shareText} onLocked={refresh} />
      )}

      {joined && STEP_OF[st.phase] !== undefined && !(st.phase === "Revealed" && ticket?.receiver) && (
        <Progress st={st} me={me} working={working} live={st.live} link={link} />
      )}

      {st.phase === "Revealed" && joined && ticket?.receiver && (
        <Reveal
          receiver={ticket.receiver}
          hidden={!!ticket.hidden}
          onHide={async (hidden) => {
            const t = { ...ticket, hidden };
            await putTicket(t);
            setTicket(t);
          }}
          opened={st.count}
          total={st.people.length}
          completed={st.completed}
        />
      )}

      {st.phase === "Voided" && <Voided st={st} ticket={joined ? ticket : undefined} onRestarted={(n) => router.push(`/d/${n}`)} />}

      {joined && <Backup ticket={ticket!} />}

      <p className="text-center text-sm text-text-2">
        <a className="text-accent-text underline underline-offset-4" href={`${config.gnoweb}/${config.realm.replace(/^gno\.land\//, "")}:${st.id}`} target="_blank" rel="noopener noreferrer">
          See this draw on chain
        </a>
      </p>
    </main>
  );
}

function JoinCard({ st, prefill, onJoined }: { st: DrawState; prefill: string; onJoined: (t: Ticket) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [restoring, setRestoring] = useState(false);
  const auto = useRef(false);

  const join = useCallback(
    async (name: string) => {
      setBusy(true);
      setError("");
      try {
        const { joinDraw } = await import("@/lib/actions");
        onJoined(await joinDraw(st.id, name));
      } catch (e) {
        setError(plainError(e));
        setBusy(false);
      }
    },
    [st.id, onJoined],
  );

  // Coming from "Join the fresh draw": the name is already known.
  useEffect(() => {
    if (prefill && !auto.current) {
      auto.current = true;
      join(prefill);
    }
  }, [prefill, join]);

  return (
    <Card>
      <h2 className="text-lg font-semibold">Join the draw</h2>
      <p className="mt-1 text-sm text-text-2">{st.people.length ? `${st.people.map((p) => p.name).join(", ")} ${st.people.length === 1 ? "is" : "are"} in.` : "Be the first in."}</p>
      <form
        className="mt-3 flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          join(String(new FormData(e.currentTarget).get("name")).trim());
        }}
      >
        <Field label="Your name" name="name" required maxLength={40} defaultValue={prefill} autoFocus autoComplete="given-name" pattern="[\p{L}\p{N} .'\-]+" />
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <Button type="submit" disabled={busy}>
          {busy ? "Joining…" : "Join"}
        </Button>
      </form>
      <p className="mt-3 text-sm text-text-2">This phone will hold your secret ticket. Don&apos;t clear your browser until the draw is done.</p>
      <div className="mt-2">
        {restoring ? <Restore draw={st.id} onRestored={onJoined} /> : <Button kind="quiet" onClick={() => setRestoring(true)}>Already joined on another phone? Restore a backup</Button>}
      </div>
    </Card>
  );
}

function WaitingRoom({ st, me, isOrganiser, ticket, shareText, onLocked }: { st: DrawState; me: number; isOrganiser: boolean; ticket: Ticket; shareText: string; onLocked: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const organiser = st.people.find((p) => p.sign === st.organiser)?.name ?? "the organiser";

  async function lock() {
    setBusy(true);
    setError("");
    try {
      const { ready, sign, unhex } = await import("@/lib/protocol");
      const { takeNonce } = await import("@/lib/store");
      await ready();
      await send(sign("Lock", "Join", [String(st.id), ticket.sign.pk], await takeNonce(ticket), { pk: unhex(ticket.sign.pk), sk: unhex(ticket.sign.sk) }));
      onLocked();
    } catch (e) {
      setError(plainError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Card>
        <h2 className="text-lg font-semibold">Who&apos;s here ({st.people.length})</h2>
        <ul className="mt-2 flex flex-wrap gap-2" aria-label="People in this draw">
          {st.people.map((p, i) => (
            <li key={p.sign} className="rounded-full bg-surface-2 px-3 py-1 text-sm">
              {p.name}
              {i === me ? " (you)" : ""}
            </li>
          ))}
        </ul>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <LinkButton href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} external kind="secondary">
            Share on WhatsApp
          </LinkButton>
          <Button
            kind="secondary"
            onClick={async () => {
              try {
                if (navigator.share) await navigator.share({ text: shareText });
                else {
                  await navigator.clipboard.writeText(shareText);
                  setCopied(true);
                }
              } catch {}
            }}
          >
            {copied ? "Copied" : "Share link"}
          </Button>
        </div>
      </Card>
      <Card>
        {isOrganiser ? (
          <>
            <Button className="w-full" onClick={lock} disabled={busy || st.people.length < 3}>
              {busy ? "Starting…" : "Draw names"}
            </Button>
            <p className="mt-2 text-sm text-text-2">
              {st.people.length < 3 ? `You need at least 3 people (${3 - st.people.length} more).` : "Once you draw, nobody else can join. Keep everyone's phone open for about 2 minutes."}
            </p>
            {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
          </>
        ) : (
          <p className="text-text-2">Waiting for {organiser} to draw names. Keep this page open.</p>
        )}
      </Card>
    </>
  );
}

function Progress({ st, me, working, live, link }: { st: DrawState; me: number; working: string; live: boolean; link: string }) {
  const at = STEP_OF[st.phase];
  const n = st.shufflers.length;
  const words: Record<string, string> = {
    Locked: "Checking everyone is here…",
    Seal1: "Making everyone's secret ticket…",
    Mix1: `Shuffling ${st.turn + 1} of ${n}…`,
    Check: "Checking your ticket…",
    Seal2: "Folding your name…",
    Mix2: `Shuffling again ${st.turn + 1} of ${n}…`,
    Revealed: "Opening your slip…",
  };
  const myTurn = (st.phase === "Mix1" || st.phase === "Mix2") && st.expected === me;
  const waitingFor =
    st.phase === "Mix1" || st.phase === "Mix2"
      ? st.expected >= 0 && st.expected !== me
        ? [st.people[st.expected]]
        : []
      : st.people.filter((p, i) => !p.done && i !== me);
  const left = Math.max(0, Math.round(st.deadline - Date.now() / 1000));

  return (
    <Card>
      <ol className="mb-4 flex gap-1" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={i} className={`h-1.5 flex-1 rounded-full ${i < at ? "bg-accent" : i === at ? "bg-accent pulse-dot" : "bg-surface-2"}`} title={s} />
        ))}
      </ol>
      <p className="text-lg font-semibold" aria-live="polite" data-testid="progress">
        {myTurn ? "Your phone is shuffling the hat…" : words[st.phase]}
      </p>
      {working && <p className="mt-1 text-sm text-text-2">This phone is taking its turn.</p>}
      {waitingFor.length > 0 && (
        <div className="mt-4 flex flex-col gap-2">
          {waitingFor.map((p) => (
            <div key={p.sign} className="flex items-center justify-between gap-3 rounded-xl bg-surface-2 p-3">
              <span className="text-sm">Waiting for {p.name} to open the link</span>
              <a
                className="shrink-0 rounded-lg border border-border px-3 py-2 text-sm font-semibold text-accent-text"
                href={`https://wa.me/?text=${encodeURIComponent(`${p.name}, the Secret Santa draw is waiting for your phone. Open it here: ${link}`)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Nudge on WhatsApp
              </a>
            </div>
          ))}
        </div>
      )}
      <p className="mt-3 text-xs text-text-2">
        {live ? "Keep this page open." : "You can close this page; come back when nudged."} This step times out in {left > 3600 ? `${Math.round(left / 3600)} h` : `${Math.ceil(left / 60)} min`}.
      </p>
    </Card>
  );
}

function plainReason(reason: string): string {
  if (/slot is missing/.test(reason)) return "After the shuffle, one phone couldn't find its own ticket in the hat. That means the hat was tampered with.";
  if (/slip is missing/.test(reason)) return "One phone's folded name wasn't genuine after the second shuffle. That means the hat was tampered with.";
  if (/timed out/.test(reason)) return "Someone's phone didn't take its turn in time.";
  if (/never locked/.test(reason)) return "The draw was never started.";
  return "A shuffle didn't add up, so the realm called the draw off on the spot. That means the hat was tampered with.";
}

function Voided({ st, ticket, onRestarted }: { st: DrawState; ticket?: Ticket; onRestarted: (n: number) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <Card>
      <h2 className="text-xl font-bold" data-testid="voided">
        {voidHeading(st.reason)}
      </h2>
      <p className="mt-2">{plainReason(st.reason)}</p>
      <p className="mt-2 text-sm text-text-2">Nobody learned who had whom. That's the point: tampering shows, and it cancels the draw for everyone.</p>
      <p className="mt-2 text-xs text-text-2">On chain: {st.reason}</p>
      <div className="mt-4">
        {st.next ? (
          <LinkButton href={`/d/${st.next}${ticket ? `?name=${encodeURIComponent(ticket.name)}` : ""}`} kind="primary">
            Join the fresh draw
          </LinkButton>
        ) : ticket ? (
          <Button
            className="w-full"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                const { restartDraw } = await import("@/lib/actions");
                onRestarted(await restartDraw(st, ticket));
              } catch (e) {
                setError(plainError(e));
                setBusy(false);
              }
            }}
          >
            {busy ? "Starting…" : "Start a fresh draw with the same people"}
          </Button>
        ) : null}
        {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
      </div>
    </Card>
  );
}
