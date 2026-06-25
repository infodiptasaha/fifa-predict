"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/contexts/AuthContext";
import clsx from "clsx";
import { Crown } from "lucide-react";

type Period = "daily" | "weekly" | "monthly" | "tournament";

interface LeaderboardRow {
  rank: number;
  userId: string;
  username: string;
  fullName: string;
  totalPoints: number;
  correctPredictions: number;
  wrongPredictions: number;
  accuracy: number;
}

const periods: { value: Period; label: string }[] = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "tournament", label: "Tournament" },
];

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [period, setPeriod] = useState<Period>("tournament");
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/leaderboard?period=${period}&limit=100`)
      .then((res) => res.json())
      .then((json) => {
        if (cancelled) return;
        setRows(json.data?.leaderboard || []);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [period]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <h1 className="font-display text-3xl tracking-tight">Leaderboard</h1>
        <p className="mt-1 text-sm text-foreground/60">
          Ranked by total points, then accuracy.
        </p>

        <div className="mt-6 flex gap-2 overflow-x-auto">
          {periods.map((p) => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={clsx(
                "rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors",
                period === p.value
                  ? "bg-pitch text-chalk dark:bg-amber dark:text-pitch-deep"
                  : "bg-foreground/5 text-foreground/70 hover:bg-foreground/10"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="pitch-rule mt-6 mb-5" />

        {loading ? (
          <p className="text-sm text-foreground/60">Loading leaderboard…</p>
        ) : rows.length === 0 ? (
          <Card className="p-6 text-sm text-foreground/60">
            No scored predictions for this period yet.
          </Card>
        ) : (
          <Card className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-pitch text-chalk">
                <tr>
                  <th className="px-4 py-3 text-left font-display text-xs tracking-wide">Rank</th>
                  <th className="px-4 py-3 text-left font-display text-xs tracking-wide">Player</th>
                  <th className="px-4 py-3 text-right font-display text-xs tracking-wide">Points</th>
                  <th className="px-4 py-3 text-right font-display text-xs tracking-wide">Correct</th>
                  <th className="px-4 py-3 text-right font-display text-xs tracking-wide">Wrong</th>
                  <th className="px-4 py-3 text-right font-display text-xs tracking-wide">Accuracy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((row) => (
                  <tr
                    key={row.userId}
                    className={clsx(
                      row.userId === user?.id && "bg-amber/10"
                    )}
                  >
                    <td className="px-4 py-3 font-display">
                      <span className="inline-flex items-center gap-1">
                        {row.rank <= 3 && (
                          <Crown
                            className={clsx(
                              "h-4 w-4",
                              row.rank === 1 && "text-amber",
                              row.rank === 2 && "text-foreground/40",
                              row.rank === 3 && "text-amber-deep/70"
                            )}
                          />
                        )}
                        {row.rank}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{row.fullName}</div>
                      <div className="text-xs text-foreground/50">@{row.username}</div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="scoreboard-digit h-6 min-w-7 px-1.5 text-xs font-bold">
                        {row.totalPoints}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-foreground/70">
                      {row.correctPredictions}
                    </td>
                    <td className="px-4 py-3 text-right text-foreground/70">
                      {row.wrongPredictions}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">
                      {row.accuracy}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </main>
    </div>
  );
}
