import Link from "next/link";
import { Header } from "@/components/ui";
import { CreateForm } from "@/components/CreateForm";
import { MyDraws } from "@/components/MyDraws";

// Illustration of Urim's own phone flow: the steps every phone runs in a real draw.
function PhoneFlow() {
  const steps = ["Your ticket is sealed on this phone", "Your phone finds its ticket after 3 shuffles", "You open one slip and check its signature"];
  return (
    <div className="relative mx-auto w-[248px] sm:w-[300px]" aria-label="Illustration: what one phone shows in a Urim draw" role="img">
      <div className="phone">
        <div className="phone-screen px-4 pb-5 pt-7 sm:px-5">
          <p className="text-[11px] font-semibold uppercase tracking-[.12em] text-accent-text">Your slip</p>
          <p className="font-display mt-1 text-xl font-extrabold leading-tight text-text sm:text-2xl">You&apos;re buying for</p>
          <div className="slip-paper float-slip mt-3 rounded-2xl px-4 py-4 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[.14em] opacity-60">opens only here</p>
            <p className="font-display mt-1 select-none text-3xl font-extrabold tracking-[.2em] opacity-80">▇▇▇▇</p>
            <div className="mx-auto mt-2 h-px w-4/5 border-t border-dashed border-current opacity-30" />
          </div>
          <ul className="mt-4 flex flex-col gap-2 text-[13px] text-text">
            {steps.map((s) => (
              <li key={s} className="flex items-start gap-2"><span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-success text-[10px] font-bold text-white">✓</span>{s}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="glass lift float-chip absolute -right-10 -top-5 hidden lg:block rounded-2xl border border-white/60 px-3 py-2 text-xs font-semibold text-text sm:block">
        3 shufflers · picked by the chain
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <Header />
      <main className="wide flex flex-1 flex-col gap-16">
        <section className="grid items-center gap-8 pt-2 lg:grid-cols-[1.15fr_1fr] lg:gap-12 lg:pt-10">
          <div className="text-center lg:text-left">
            <p className="glass inline-flex items-center gap-2 rounded-full border border-white/60 px-3 py-1.5 text-xs font-semibold text-text sm:text-sm">
              <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" /> Group gift exchange, no sign-up
            </p>
            <h1 className="font-display mt-4 text-[44px] font-extrabold leading-[.95] text-text sm:text-7xl lg:text-[88px]">
              Draw names for a group gift exchange. Nobody sees the list.
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base text-text-2 sm:text-lg lg:mx-0">
              Share one link with your group. Everyone sees only who they&apos;re buying a gift for, and even the host can&apos;t peek. No app, wallet, or sign-up.
            </p>
            <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row lg:justify-start sm:justify-center">
              <a href="#start" className="btn-primary press inline-flex min-h-12 w-full items-center justify-center rounded-full px-7 text-base font-semibold whitespace-nowrap text-on-accent sm:w-auto">Start my gift draw →</a>
              <Link href="/judges" className="press inline-flex min-h-12 w-full items-center justify-center rounded-full border border-border-subtle bg-surface px-6 text-base font-semibold text-text lift sm:w-auto sm:whitespace-nowrap">Judges: see a finished draw in 10 seconds</Link>
            </div>
          </div>
          <PhoneFlow />
        </section>

        <section id="start" className="mx-auto grid w-full max-w-5xl scroll-mt-24 items-start gap-8 lg:grid-cols-[1fr_1.1fr]">
          <div className="lg:sticky lg:top-28">
            <p className="text-sm font-semibold text-accent-text">Takes about two minutes</p>
            <h2 className="font-display mt-1 text-4xl font-extrabold leading-none text-text sm:text-5xl">Start a draw. Send one link.</h2>
            <ol className="mt-6 flex flex-col divide-y divide-border-subtle border-y border-border-subtle" aria-label="How a draw stays secret">
              {[
                ["01", "Open the link. Your phone makes its own secret ticket."],
                ["02", "Three people the chain picks, not the organiser, shuffle the hat."],
                ["03", "Your phone checks its ticket survived. If anyone tampers, the draw is called off for everyone."],
                ["04", "Open your slip. Nobody can read the pairs, unless all 3 shufflers team up."],
              ].map(([n, t]) => (
                <li key={n} className="flex gap-4 py-3.5 text-[15px] text-text"><span className="font-display w-8 shrink-0 text-lg font-extrabold text-accent-text tabular-nums">{n}</span>{t}</li>
              ))}
            </ol>
          </div>
          <div className="flex min-w-0 flex-col gap-5">
            <CreateForm />
            <MyDraws />
          </div>
        </section>
      </main>
      <footer className="wide mt-16 flex flex-col items-center justify-between gap-2 border-t border-border-subtle pt-6 text-xs text-text-2 sm:flex-row">
        <span>Urim is live on the Gno.land mainnet: <a className="underline" href="https://gno.land/r/g1efejv30mcyz2tglm36263ha83ttv4zfu0gnnq0/urim/v0">see the realm</a>. Built for the Gnome Tavern hackathon. An independent project, not made by Gno.land.</span>
        <span className="flex gap-4"><Link href="/judges" className="hover:text-text">For judges</Link><Link href="/compare" className="hover:text-text">Compare</Link></span>
      </footer>
    </>
  );
}
