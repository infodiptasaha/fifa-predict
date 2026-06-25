import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Trophy, Target, BarChart3, ShieldCheck } from "lucide-react";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-pitch-deep text-chalk">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, transparent, transparent 39px, rgba(245,243,236,1) 39px, rgba(245,243,236,1) 40px)",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="font-display text-sm uppercase tracking-[0.2em] text-amber">
                Matchday Prediction League
              </p>
              <h1 className="mt-3 font-display text-5xl leading-[1.05] tracking-tight sm:text-6xl">
                Call the score.
                <br />
                Earn the points.
                <br />
                <span className="text-amber">Top the table.</span>
              </h1>
              <p className="mt-6 max-w-md text-base text-chalk/75">
                Predict every World Cup fixture before kickoff. Get the winner
                right for 3 points, nail the exact score for 5. Compete on a
                live, tournament-long leaderboard.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/register">
                  <Button size="lg">Join the league</Button>
                </Link>
                <Link href="/leaderboard">
                  <Button size="lg" variant="secondary" className="border-chalk/40 text-chalk hover:bg-chalk/10">
                    View leaderboard
                  </Button>
                </Link>
              </div>
            </div>

            {/* Signature element: a "team sheet" scoreboard card */}
            <Card className="border-chalk/15 bg-pitch/60 p-6 text-chalk backdrop-blur">
              <div className="flex items-center justify-between text-xs uppercase tracking-wide text-chalk/60">
                <span>Group A · Matchday 3</span>
                <span className="text-amber">Predictions close at kickoff</span>
              </div>
              <div className="pitch-rule my-4" />
              <div className="flex items-center justify-between">
                <TeamRow flag="🇧🇷" name="Brazil" />
                <div className="flex items-center gap-2">
                  <span className="scoreboard-digit h-10 w-10 text-lg font-bold">2</span>
                  <span className="font-display text-chalk/50">–</span>
                  <span className="scoreboard-digit h-10 w-10 text-lg font-bold">1</span>
                </div>
                <TeamRow flag="🇦🇷" name="Argentina" reverse />
              </div>
              <div className="pitch-rule my-4" />
              <div className="flex items-center justify-between text-sm">
                <span className="text-chalk/60">Community lean</span>
                <span className="font-display text-amber">61% Brazil</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-chalk/10">
                <div className="h-full w-[61%] bg-amber" />
              </div>
              <p className="mt-4 text-xs text-chalk/50">
                Stats unlock once you submit your own prediction.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* How it works — numbered because it IS a real sequence: predict, lock, score */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="font-display text-2xl tracking-tight sm:text-3xl">
          How a matchday works
        </h2>
        <div className="pitch-rule mt-4 mb-10" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Step
            number="01"
            icon={<Target className="h-5 w-5" />}
            title="Predict"
            text="Pick the winner, or call the exact score before kickoff."
          />
          <Step
            number="02"
            icon={<ShieldCheck className="h-5 w-5" />}
            title="Lock in"
            text="One prediction per match. Edit freely until the whistle."
          />
          <Step
            number="03"
            icon={<BarChart3 className="h-5 w-5" />}
            title="Reveal"
            text="See community percentages only after you've voted."
          />
          <Step
            number="04"
            icon={<Trophy className="h-5 w-5" />}
            title="Score"
            text="3 points for the right result, 5 for the exact score."
          />
        </div>
      </section>

      {/* Points table */}
      <section className="bg-chalk-dim/40 py-16 dark:bg-pitch/20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="font-display text-2xl tracking-tight sm:text-3xl">
            Scoring
          </h2>
          <div className="pitch-rule mt-4 mb-8" />
          <Card className="overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-pitch text-chalk">
                <tr>
                  <th className="px-4 py-3 text-left font-display tracking-wide">
                    Prediction Type
                  </th>
                  <th className="px-4 py-3 text-right font-display tracking-wide">
                    Points
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <Row label="Correct winner" points={3} />
                <Row label="Correct draw" points={3} />
                <Row label="Exact score" points={5} />
                <Row label="Wrong prediction" points={0} />
              </tbody>
            </table>
          </Card>
        </div>
      </section>

      <footer className="mt-auto border-t border-border py-8 text-center text-xs text-foreground/50">
        FIFA Predict is an independent fan prediction league. Not affiliated
        with FIFA.
      </footer>
    </div>
  );
}

function TeamRow({
  flag,
  name,
  reverse,
}: {
  flag: string;
  name: string;
  reverse?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-2 ${reverse ? "flex-row-reverse" : ""}`}
    >
      <span className="text-2xl">{flag}</span>
      <span className="font-display text-sm tracking-wide">{name}</span>
    </div>
  );
}

function Step({
  number,
  icon,
  title,
  text,
}: {
  number: string;
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <span className="font-display text-xs text-foreground/40">
          {number}
        </span>
        <span className="text-amber-deep dark:text-amber">{icon}</span>
      </div>
      <h3 className="mt-3 font-display text-lg tracking-wide">{title}</h3>
      <p className="mt-1 text-sm text-foreground/65">{text}</p>
    </Card>
  );
}

function Row({ label, points }: { label: string; points: number }) {
  return (
    <tr>
      <td className="px-4 py-3 text-foreground/80">{label}</td>
      <td className="px-4 py-3 text-right">
        <span className="scoreboard-digit h-7 w-10 text-sm font-bold">
          {points}
        </span>
      </td>
    </tr>
  );
}
