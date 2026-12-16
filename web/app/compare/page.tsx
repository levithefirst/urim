import type { Metadata } from "next";
import { Card, Header, LinkButton } from "@/components/ui";
import { publicSeedPairs } from "@/lib/compare";
import { gnowebDraw } from "@/lib/judges";

export const metadata: Metadata = {
  title: "Urim vs a public-seed draw: same six names",
  description: "The same six names drawn two ways. In a public-seed draw anyone can read who gives to whom. On Urim's chain page you see names, phases and checks only.",
};

const NAMES = ["Ada", "Bea", "Cai", "Dov", "Eli", "Fay"];
const SEED = "example-seed-2026";
const YULE = "https://github.com/elpinyeknom/yule-circle";

export default function Compare() {
  const pairs = publicSeedPairs(NAMES, SEED);
  return (
    <>
      <Header />
      <main className="flex min-w-0 flex-1 flex-col gap-4">
        <div>
          <p className="text-sm font-medium text-accent-text">Compare</p>
          <h1 className="font-display text-4xl font-extrabold leading-[.95]">Same six names. One draw leaks the pairs.</h1>
          <p className="mt-1 text-sm text-text-2">Left: what anyone can read when a draw uses a public seed. Right: what the chain shows for Urim draw #1.</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Card className="min-w-0 !p-3">
            <h2 className="text-base font-semibold">Public-seed draw</h2>
            <p className="text-xs text-text-2">Illustration</p>
            <ul className="mt-2 flex flex-col gap-1 text-sm" data-testid="compare-public">
              {pairs.map(([g, r]) => (
                <li key={g} className="break-words">
                  {g} <span aria-hidden>→</span> <span className="sr-only">gives to</span>
                  <strong>{r}</strong>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm font-semibold">Anyone can read who gives to whom.</p>
          </Card>
          <Card className="min-w-0 !p-3">
            <h2 className="text-base font-semibold">Urim draw #1</h2>
            <p className="text-xs text-text-2">On gnoweb</p>
            <ul className="mt-2 flex flex-col gap-1 text-sm" data-testid="compare-urim">
              {NAMES.map((n) => (
                <li key={n} className="break-words">
                  {n} <span className="text-success">✓ opened</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm font-semibold text-success">Names, phases and checks only. Nobody can read the pairs, unless all 3 shufflers team up.</p>
          </Card>
        </div>

        <Card>
          <h2 className="text-lg font-semibold">What you are looking at</h2>
          <ul className="mt-2 flex list-disc flex-col gap-2 pl-5 text-sm">
            <li>
              <strong>Left is our own illustration</strong>, not a rival&apos;s data. The seed is <code className="break-all">{SEED}</code>. Rerun a single-cycle shuffle on it and you get the same pairs. That is what &quot;public seed&quot; means.
            </li>
            <li>
              Yule Circle, a Gno.land gift-exchange app, uses a public seed and says so. Its README: &quot;The matching is <strong>not cryptographically secret</strong>.&quot; It calls this a known limit of a public chain.{" "}
              <a className="text-accent-text underline underline-offset-4" href={YULE} target="_blank" rel="noopener noreferrer">
                Read it
              </a>
              .
            </li>
            <li>
              <strong>Right is real.</strong> Draw #1 &quot;Office Crew&quot; finished on the Onyx testnet with these six names. Each name sits in a sealed slip that only the receiving phone can open, so the chain page has no pairs to list.
            </li>
          </ul>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold">What Urim does not claim</h2>
          <p className="mt-1 text-sm">
            If all 3 shufflers collude they could learn the pairs. Urim detects tampering and cancels the draw, but cannot prove who cheated. Both draws here are our own test runs.
          </p>
        </Card>

        <div className="flex flex-col gap-2">
          <LinkButton href={gnowebDraw(1)} external>
            Draw #1 on gnoweb
          </LinkButton>
          <LinkButton href="/judges">Back to the judges replay</LinkButton>
        </div>
      </main>
    </>
  );
}
