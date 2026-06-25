"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/StatusBadge";
import { CountdownTimer } from "@/components/CountdownTimer";
import { useAuth } from "@/contexts/AuthContext";
import { flagFor } from "@/lib/flags";
import { Target, Trophy, TrendingUp, ListChecks } from "lucide-react";

interface MatchDoc {
  _id: string;
  teamA: string;
  teamACode: string;
  teamB: string;
  teamBCode: string;
  matchDate: string;
  status: "upcoming" | "live" | "finished";
  stage?: string;
}

export default function DashboardPage() {
  const { user, loading: userLoading } = useAuth();
  const [matches, setMatches] = useState<MatchDoc[]>([]);
  const [myPredictionIds, setMyPredictionIds] = useState<Set<string>>(new Set());
  const [rank, setRank] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const userId = user.id;

    async function load() {
      const [matchesRes, leaderboardRes] = await Promise.all([
        fetch("/api/matches?status=upcoming", { credentials: "include" }),
        fetch("/api/leaderboard?period=tournament&limit=200", {
          credentials: "include",
        }),
      ]);

      const matchesJson = await matchesRes.json();
      const upcoming: MatchDoc[] = matchesJson.data?.matches || [];
      setMatches(upcoming.slice(0, 5));

      // Find which of these the user has already predicted.
      const predictedIds = new Set<string>();
      await Promise.all(
        upcoming.slice(0, 5).map(async (m) => {
          const res = await fetch(`/api/predictions?matchId=${m._id}`, {
            credentials: "include",
          });
          const json = await res.json();
          if (json.data?.myPrediction) predictedIds.add(m._id);
        })
      );
      setMyPredictionIds(predictedIds);

      const lbJson = await leaderboardRes.json();
      const board = lbJson.data?.leaderboard || [];
      const mine = board.find((row: { userId: string }) => row.userId === userId);
      setRank(mine ? mine.rank : null);

      setLoading(false);
    }

    load();
  }, [user]);

  if (userLoading || !user) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 py-12 text-sm text-foreground/60">
          {userLoading ? "Loading…" : "Please log in to view your dashboard."}
        </main>
      </div>
    );
  }

  const accuracy =
    (user.correctPredictions || 0) + (user.wrongPredictions || 0) > 0
      ? Math.round(
          ((user.correctPredictions || 0) /
            ((user.correctPredictions || 0) + (user.wrongPredictions || 0))) *
            100
        )
      : 0;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <h1 className="font-display text-3xl tracking-tight">
          Welcome back, {user.fullName.split(" ")[0]}
        </h1>
        <p className="mt-1 text-sm text-foreground/60">
          Here&apos;s where your league stands today.
        </p>

        {/* Stat strip */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<Trophy className="h-5 w-5" />}
            label="Total points"
            value={user.totalPoints}
          />
          <StatCard
            icon={<TrendingUp className="h-5 w-5" />}
            label="Leaderboard rank"
            value={rank ? `#${rank}` : "—"}
          />
          <StatCard
            icon={<Target className="h-5 w-5" />}
            label="Accuracy"
            value={`${accuracy}%`}
          />
          <StatCard
            icon={<ListChecks className="h-5 w-5" />}
            label="Correct / Wrong"
            value={`${user.correctPredictions || 0} / ${user.wrongPredictions || 0}`}
          />
        </div>

        {/* Upcoming matches */}
        <div className="mt-10 flex items-center justify-between">
          <h2 className="font-display text-xl tracking-wide">
            Upcoming fixtures
          </h2>
          <Link href="/predictions" className="text-sm font-semibold text-pitch dark:text-amber">
            View all
          </Link>
        </div>
        <div className="pitch-rule mt-3 mb-5" />

        {loading ? (
          <p className="text-sm text-foreground/60">Loading fixtures…</p>
        ) : matches.length === 0 ? (
          <Card className="p-6 text-sm text-foreground/60">
            No upcoming fixtures right now. Check back soon.
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {matches.map((m) => (
              <Card key={m._id} className="p-5">
                <div className="flex items-center justify-between text-xs uppercase tracking-wide text-foreground/50">
                  <span>{m.stage || "Group Stage"}</span>
                  <StatusBadge status={m.status} />
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="flex items-center gap-2 font-display text-sm">
                    <span className="text-xl">{flagFor(m.teamACode)}</span>
                    {m.teamA}
                  </span>
                  <span className="text-xs text-foreground/40">vs</span>
                  <span className="flex items-center gap-2 font-display text-sm">
                    {m.teamB}
                    <span className="text-xl">{flagFor(m.teamBCode)}</span>
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <CountdownTimer matchDate={m.matchDate} />
                  {myPredictionIds.has(m._id) ? (
                    <span className="text-xs font-semibold text-pitch dark:text-amber">
                      ✔ Predicted
                    </span>
                  ) : (
                    <Link href={`/predictions?match=${m._id}`}>
                      <Button size="sm">Predict</Button>
                    </Link>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-foreground/50">
          {label}
        </span>
        <span className="text-amber-deep dark:text-amber">{icon}</span>
      </div>
      <p className="mt-2 font-display text-3xl tracking-tight">{value}</p>
    </Card>
  );
}
