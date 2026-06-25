"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import { flagFor } from "@/lib/flags";

interface PopulatedMatch {
  _id: string;
  teamA: string;
  teamACode: string;
  teamB: string;
  teamBCode: string;
  finalScoreA?: number;
  finalScoreB?: number;
  matchDate: string;
}

interface PredictionRow {
  _id: string;
  matchId: PopulatedMatch;
  predictedWinner: "teamA" | "teamB" | "draw";
  predictedScoreA?: number;
  predictedScoreB?: number;
  pointsEarned: number;
  status: "won" | "lost" | "pending";
}

interface Stats {
  totalPredictions: number;
  won: number;
  lost: number;
  pending: number;
  accuracy: number;
  totalPoints: number;
}

function winnerLabel(
  winner: "teamA" | "teamB" | "draw",
  match: PopulatedMatch
) {
  if (winner === "draw") return "Draw";
  return winner === "teamA" ? match.teamA : match.teamB;
}

export default function ResultsPage() {
  const { user, loading: userLoading } = useAuth();
  const [predictions, setPredictions] = useState<PredictionRow[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetch("/api/predictions/my-history", { credentials: "include" })
      .then((res) => res.json())
      .then((json) => {
        setPredictions(json.data?.predictions || []);
        setStats(json.data?.stats || null);
        setLoading(false);
      });
  }, [user]);

  if (userLoading) return null;
  if (!user) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex flex-1 items-center justify-center text-sm text-foreground/60">
          Please log in to view your results.
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        <h1 className="font-display text-3xl tracking-tight">My results</h1>
        <p className="mt-1 text-sm text-foreground/60">
          Every prediction you&apos;ve made, scored and tracked.
        </p>

        {stats && (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <MiniStat label="Total points" value={stats.totalPoints} />
            <MiniStat label="Won" value={stats.won} />
            <MiniStat label="Lost" value={stats.lost} />
            <MiniStat label="Accuracy" value={`${stats.accuracy}%`} />
          </div>
        )}

        <div className="pitch-rule mt-8 mb-5" />

        {loading ? (
          <p className="text-sm text-foreground/60">Loading history…</p>
        ) : predictions.length === 0 ? (
          <Card className="p-6 text-sm text-foreground/60">
            You haven&apos;t made any predictions yet.
          </Card>
        ) : (
          <Card className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-pitch text-chalk">
                <tr>
                  <th className="px-4 py-3 text-left font-display text-xs tracking-wide">Match</th>
                  <th className="px-4 py-3 text-left font-display text-xs tracking-wide">Your call</th>
                  <th className="px-4 py-3 text-left font-display text-xs tracking-wide">Final result</th>
                  <th className="px-4 py-3 text-left font-display text-xs tracking-wide">Status</th>
                  <th className="px-4 py-3 text-right font-display text-xs tracking-wide">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {predictions.map((p) => {
                  const m = p.matchId;
                  const hasResult =
                    m.finalScoreA !== undefined && m.finalScoreB !== undefined;
                  return (
                    <tr key={p._id}>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          {flagFor(m.teamACode)} {m.teamA} vs {m.teamB}{" "}
                          {flagFor(m.teamBCode)}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {winnerLabel(p.predictedWinner, m)}
                        {p.predictedScoreA !== undefined &&
                          p.predictedScoreB !== undefined && (
                            <span className="ml-1 text-foreground/50">
                              ({p.predictedScoreA}-{p.predictedScoreB})
                            </span>
                          )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {hasResult
                          ? `${m.teamA} ${m.finalScoreA}-${m.finalScoreB} ${m.teamB}`
                          : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="px-4 py-3 text-right font-display">
                        <span className="scoreboard-digit h-6 min-w-6 px-1.5 text-xs font-bold">
                          {p.pointsEarned}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        )}
      </main>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string | number }) {
  return (
    <Card className="p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-foreground/50">
        {label}
      </p>
      <p className="mt-1 font-display text-2xl">{value}</p>
    </Card>
  );
}
