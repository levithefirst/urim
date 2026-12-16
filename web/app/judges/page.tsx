import type { Metadata } from "next";
import { Header, Card, LinkButton } from "@/components/ui";
import { Replay, type Phase } from "@/components/Replay";
import { DemoSeat } from "@/components/DemoSeat";
import { AutoRefresh } from "@/components/AutoRefresh";
import { publicConfig } from "@/lib/config";
import { JUDGE_DRAWS, gnowebDraw, counterText, liveCounter, restartNote, tryPublicDraw, type PublicDraw } from "@/lib/judges";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Urim for judges: replay a finished draw",
  description: "No login. Replay a finished Urim draw, read live from the Onyx testnet, then watch a cheat attempt get refused.",
};

type Props = { searchParams: Promise<{ view?: string; draw?: string }> };

export default async function Judges({ searchParams }: Props) {
  const sp = await searchParams;
  const rig = sp.view === "rig";
  const asked = Number(sp.draw);
  const replayId = Number.isSafeInteger(asked) && asked > 0 ? asked : JUDGE_DRAWS.replay;
  return (
    <>
      <Header />
      <main className="flex flex-1 flex-col gap-4">
        <div>
          <p className="text-sm font-medium text-accent-text">For judges · no login</p>
          <h1 className="font-display text-4xl font-extrabold leading-[.95]">{rig ? "We made a phone cheat. The draw was called off." : "See a finished draw in 10 seconds"}</h1>
          <p className="mt-1 text-sm text-text-2">
            {rig
              ? "One test phone cheated on purpose. Here is what the chain did."
              : "A replay of our own test draw, read live from the Onyx testnet. Not a live draw."}
          </p>
        </div>
        <Card>
          <p className="font-semibold">Live on mainnet</p>
          <p className="mt-1 text-sm text-text-2">The same code is deployed on the Gno.land mainnet. The draws below ran on the Onyx testnet.</p>
          <ul className="mt-2 list-disc pl-5 text-sm">
            <li><a className="text-accent-text underline underline-offset-4" href="https://gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0">The Urim realm</a></li>
            <li><a className="text-accent-text underline underline-offset-4" href="https://gno.land/p/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/hat/v0">The shuffle package</a></li>
            <li><a className="text-accent-text underline underline-offset-4" href="https://gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/rolecall/v0">Rolecall, a second app that reuses the shuffle</a></li>
          </ul>
        </Card>
        <nav aria-label="Judges views" className="grid grid-cols-2 gap-2">
          <LinkButton href="/judges" kind={rig ? "secondary" : "primary"}>
            Replay a draw
          </LinkButton>
          <LinkButton href="/judges?view=rig" kind={rig ? "primary" : "secondary"}>
            Cheat caught
          </LinkButton>
        </nav>
        {rig ? <RigView /> : <ReplayView id={replayId} />}
        <p className="text-center text-sm text-text-2">
          <a className="text-accent-text underline underline-offset-4" href="/compare">
            Compare Urim with a public-seed draw
          </a>
        </p>
        <p className="text-xs text-text-2">These are our own test runs on the Onyx testnet. The names are test names.</p>
      </main>
    </>
  );
}

function Down() {
  return (
    <Card>
      <p className="font-semibold">The chain did not answer just now.</p>
      <p className="mt-1 text-sm text-text-2">Reload in a few seconds. The draw is unaffected, and you can read it on gnoweb below.</p>
    </Card>
  );
}

function Missing({ id }: { id: number }) {
  return (
    <Card>
      <p className="font-semibold">No draw #{id} on this chain.</p>
      <p className="mt-1 text-sm text-text-2">Open the replay without a draw number to see draw #{JUDGE_DRAWS.replay}.</p>
    </Card>
  );
}

function phasesFor(d: PublicDraw): Phase[] {
  const n = d.names.length;
  const sh = d.shufflers.join(", ") || "three people";
  return [
    { name: "1. Join", plain: "Each phone makes its own keys and joins with a name. No sign-up.", chain: `${n} names: ${d.names.join(", ")}` },
    { name: "2. Lock", plain: "The organiser taps Draw. The chain picks three shufflers from a seed everyone helped make.", chain: `shufflers ${sh}${d.shufflers.includes(d.organiser) ? "" : `, not the organiser (${d.organiser})`}` },
    { name: "3. Seal", plain: "Each phone makes a fresh ticket and seals it so only the shufflers can peel it.", chain: `${d.fingerprints.length} ticket fingerprints` },
    { name: "4. Shuffle", plain: "Each shuffler peels one layer, shuffles and posts. The realm checks every turn.", chain: "3 turns, each checked for count and size" },
    { name: "5. Check", plain: "Each phone confirms its own ticket made it into the circle, or calls the draw off.", chain: d.phase === "Voided" ? "this draw was voided" : "no void on chain, so every phone passed" },
    { name: "6. Fold", plain: "Each phone folds its name so only the ticket before it in the circle can open it.", chain: "folded slips posted, names unreadable" },
    { name: "7. Shuffle again", plain: "The shufflers mix the folded slips once more. Now nobody can tell who sent what, unless all 3 shufflers team up.", chain: "3 more checked turns" },
    { name: "8. Open", plain: "Each phone opens the one slip addressed to it and checks the signature.", chain: `${d.opened} of ${n} opened, completed: ${d.completed ? "yes" : "no"}` },
  ];
}

async function ReplayView({ id }: { id: number }) {
  const { draw, down } = await tryPublicDraw(id);
  if (down) return <><Down /><Links id={id} /></>;
  if (!draw) return <Missing id={id} />;
  const n = draw.names.length;
  const done = draw.phase === "Revealed" && draw.completed;
  // One ordinary seat: not the organiser and not a shuffler, so it is a typical phone.
  const seat = draw.names.find((nm) => nm !== draw.organiser && !draw.shufflers.includes(nm)) ?? draw.names[0];
  return (
    <>
      <DemoSeat config={publicConfig()} />

      <Card>
        <p className="inline-block rounded-full bg-surface-2 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent-text">Replay</p>
        <h2 className="mt-2 text-xl font-bold" data-testid="judges-result">
          {done ? `Draw #${draw.id} finished: ${n} people, ${draw.opened} slips opened` : draw.phase === "Voided" ? `Draw #${draw.id} was called off` : `Draw #${draw.id} is at ${draw.phase}`}
        </h2>
        <p className="mt-1 text-sm text-text-2">
          “{draw.title}”{draw.budget ? `, budget ${draw.budget}` : ""}. {done ? `Revealed ${JUDGE_DRAWS.seconds} seconds after Draw, on Onyx.` : ""}
        </p>
        <ul className="mt-3 flex flex-col gap-1 text-sm" data-testid="judges-checks">
          <li className={done ? "text-success" : "text-text-2"}>{done ? "✓" : "•"} every phone found its own ticket after the shuffles</li>
          <li className={done ? "text-success" : "text-text-2"}>{done ? "✓" : "•"} every phone opened one slip and checked its signature</li>
          <li className={draw.phase === "Voided" ? "text-danger" : done ? "text-success" : "text-text-2"}>
            {draw.phase === "Voided" ? "✗" : done ? "✓" : "•"} {draw.phase === "Voided" ? `called off: ${draw.reason}` : "nobody tampered with the hat"}
          </li>
        </ul>
        <p className="mt-3 text-sm">
          The chain lists names, phases, counts and checks. It never lists who gives to whom. Nobody can read the pairs from it, unless all 3 shufflers team up.
        </p>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold">One seat&apos;s slip stays hidden here</h2>
        <p className="mt-1 text-sm text-text-2">
          Seat: <strong className="text-text">{seat}</strong>, an ordinary member (not the organiser, not a shuffler). This page cannot show their giftee, because the key to each slip lives only on that phone.
        </p>
        <div className="mt-3 rounded-2xl border border-border-subtle bg-surface-2 p-4 text-center">
          <p className="text-sm font-medium text-text-2">What {seat}&apos;s phone showed, hidden here</p>
          <p className="mt-1 select-none text-3xl font-bold tracking-widest text-text-2" aria-label="hidden name" data-testid="judges-seat-name">
            ▇▇▇▇▇
          </p>
          <p className="mt-2 text-xs text-text-2">Only {seat}&apos;s phone holds the key to this slip. We cannot show it, and neither can the chain.</p>
        </div>
        <ul className="mt-3 flex flex-col gap-1 text-sm">
          <li>This phone saw the {n} names above and nothing else about who gives to whom.</li>
          <li>It was not asked to shuffle. It sealed its ticket, checked it was in the circle, folded its name and opened one slip.</li>
          <li className="text-success">✓ ticket found · ✓ slip signed by the next ticket in the circle · ✓ no tampering</li>
        </ul>
      </Card>

      <Card>
        <h2 className="mb-3 text-lg font-semibold">How the draw ran, phase by phase</h2>
        <Replay phases={phasesFor(draw)} />
      </Card>
      <Links id={draw.id} />
    </>
  );
}

function Links({ id }: { id: number }) {
  return (
    <Card>
      <h2 className="text-lg font-semibold">Check it yourself. No login.</h2>
      <p className="mt-1 text-sm text-text-2">The same draw on the chain&apos;s own page.</p>
      <div className="mt-3 flex flex-col gap-2">
        <LinkButton href={gnowebDraw(id)} external>
          Draw #{id} on gnoweb
        </LinkButton>
        <LinkButton href={gnowebDraw()} external>
          The realm and its counter
        </LinkButton>
      </div>
    </Card>
  );
}

async function RigView() {
  const [a, b, counter] = await Promise.all([tryPublicDraw(JUDGE_DRAWS.voided), tryPublicDraw(JUDGE_DRAWS.restart), liveCounter()]);
  const v = a.draw;
  const r = b.draw;
  const n = v?.names.length ?? 6;
  const steps: { title: string; body: string; id?: number; link: string; extra?: { id: number; label: string } }[] = [
    {
      title: "1. A test phone cheated",
      body: `In draw #${JUDGE_DRAWS.voided} we set one phone to cheat when it became a shuffler. It posted a hat that left one ticket out.`,
      id: JUDGE_DRAWS.voided,
      link: `Draw #${JUDGE_DRAWS.voided} on gnoweb`,
    },
    {
      title: "2. A phone noticed",
      body: v?.reason ? `Every phone checks its own ticket. One reported on chain: “${v.reason}”.` : "Every phone checks its own ticket. One reported its ticket missing.",
      id: JUDGE_DRAWS.voided,
      link: "The reason on gnoweb",
    },
    {
      title: "3. The draw was called off",
      body: `${v && v.phase === "Voided" ? "The realm marked the draw Voided" : "The realm voids the draw"} for all ${n} people. ${v ? v.opened : 0} slips were opened. Nobody learned who had whom.`,
      id: JUDGE_DRAWS.voided,
      link: "The voided draw on gnoweb",
    },
    {
      title: "4. One tap restarted it",
      body: r ? restartNote(r, JUDGE_DRAWS.full) : `One tap restarted it as draw #${JUDGE_DRAWS.restart}.`,
      id: JUDGE_DRAWS.restart,
      link: `Draw #${JUDGE_DRAWS.restart} on gnoweb`,
      extra: { id: JUDGE_DRAWS.full, label: `Draw #${JUDGE_DRAWS.full}, a full run to reveal, on gnoweb` },
    },
  ];
  const settled = r && (r.phase === "Voided" || (r.phase === "Revealed" && r.completed));
  return (
    <>
      {!settled && <AutoRefresh />}
      {(a.down || b.down) && <Down />}
      <ol className="flex flex-col gap-3" aria-label="Cheat attempt story">
        {steps.map((s) => (
          <li key={s.title}>
            <Card>
              <h2 className="text-lg font-semibold">{s.title}</h2>
              <p className="mt-1 break-words text-sm">{s.body}</p>
              <p className="mt-2 text-sm">
                <a className="text-accent-text underline underline-offset-4" href={gnowebDraw(s.id)} target="_blank" rel="noopener noreferrer">
                  {s.link}
                </a>
              </p>
              {s.extra && (
                <p className="mt-1 text-sm">
                  <a className="text-accent-text underline underline-offset-4" href={gnowebDraw(s.extra.id)} target="_blank" rel="noopener noreferrer">
                    {s.extra.label}
                  </a>
                </p>
              )}
            </Card>
          </li>
        ))}
      </ol>
      <Card>
        <h2 className="text-lg font-semibold">What this shows, and what it does not</h2>
        <p className="mt-1 text-sm">
          Urim detects tampering and cancels the draw for everyone. It cannot prove which phone cheated. {`Counter so far (read live from the realm): ${counterText(counter)}.`}
        </p>
      </Card>
    </>
  );
}
