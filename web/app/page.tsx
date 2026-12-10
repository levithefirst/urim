import { Header, LinkButton } from "@/components/ui";
import { CreateForm } from "@/components/CreateForm";
import { MyDraws } from "@/components/MyDraws";

export default function Home() {
  return (
    <>
      <Header />
      <main className="flex flex-1 flex-col gap-5">
        <div>
          <h1 className="text-3xl font-bold leading-tight text-text">Secret Santa the organiser can't peek at.</h1>
          <p className="mt-2 text-base text-text-2">
            Draw names online so nobody, not even the organiser, can peek or rig who gets whom, unless all 3 shufflers team up. No app, no wallet, no sign-up: send the link to your group.
          </p>
          <div className="mt-3">
            <LinkButton href="/judges">Judges: see a finished draw in 10 seconds</LinkButton>
          </div>
        </div>
        <CreateForm />
        <MyDraws />
        <section className="text-sm text-text-2">
          <h2 className="mb-1 font-semibold text-text">Why you can trust it</h2>
          <p>
            Every phone makes its own secret ticket. Three people picked by the chain, not by the organiser, each shuffle the hat once. Your phone checks its own ticket made it
            through, so if anyone tampers, the draw is called off for everyone. Nobody can work out who got whom, unless all 3 shufflers team up.
          </p>
        </section>
      </main>
      <footer className="mt-8 text-xs text-text-2">Runs on the Gno.land testnet. An independent project, not made by Gno.land.</footer>
    </>
  );
}
