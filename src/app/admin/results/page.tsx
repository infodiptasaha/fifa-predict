"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/contexts/AuthContext";
import { flagFor } from "@/lib/flags";

interface MatchDoc {
  _id: string;
  teamA: string;
  teamACode: string;
  teamB: string;
  teamBCode: string;
  matchDate: string;
  status: "upcoming" | "live" | "finished";
  isResultPublished: boolean;
}

export default function AdminResultsPage() {
  const { user, loading: userLoading } = useAuth();
  const [matches, setMatches] = useState<MatchDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [scores, setScores] = useState<Record<string, { a: string; b: string }>>(
    {}
  );
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, string>>({});

  async function loadMatches() {
    const res = await fetch("/api/matches");
    const json = await res.json();
    setMatches((json.data?.matches || []).filter((m: MatchDoc) => !m.isResultPublished));
    setLoading(false);
  }

  useEffect(() => {
    if (user?.role === "admin") loadMatches();
  }, [user]);

  async function publishResult(matchId: string) {
    const score = scores[matchId];
    if (!score || score.a === "" || score.b === "") {
      setFeedback((f) => ({ ...f, [matchId]: "Enter both scores first." }));
      return;
    }

    setSubmittingId(matchId);
    setFeedback((f) => ({ ...f, [matchId]: "" }));

    try {
      const res = await fetch(`/api/admin/results/${matchId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          finalScoreA: Number(score.a),
          finalScoreB: Number(score.b),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback((f) => ({ ...f, [matchId]: json.error || "Failed to publish." }));
        return;
      }
      setFeedback((f) => ({
        ...f,
        [matchId]: `Published. Scored ${json.data.scored.total} predictions.`,
      }));
      setTimeout(loadMatches, 1200);
    } catch {
      setFeedback((f) => ({ ...f, [matchId]: "Something went wrong." }));
    } finally {
      setSubmittingId(null);
    }
  }

  if (userLoading) return null;
  if (!user || user.role !== "admin") {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex flex-1 items-center justify-center text-sm text-foreground/60">
          Admin access required.
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <h1 className="font-display text-3xl tracking-tight">
          Publish results
        </h1>
        <p className="mt-1 text-sm text-foreground/60">
          Entering a final score locks the match and automatically scores
          every prediction.
        </p>

        <div className="pitch-rule mt-6 mb-5" />

        {loading ? (
          <p className="text-sm text-foreground/60">Loading…</p>
        ) : matches.length === 0 ? (
          <Card className="p-6 text-sm text-foreground/60">
            All fixtures have published results.
          </Card>
        ) : (
          <div className="flex flex-col gap-4">
            {matches.map((m) => (
              <Card key={m._id} className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm">
                    <span>{flagFor(m.teamACode)}</span>
                    <span className="font-display">{m.teamA}</span>
                    <span className="text-foreground/40">vs</span>
                    <span className="font-display">{m.teamB}</span>
                    <span>{flagFor(m.teamBCode)}</span>
                  </div>
                  <StatusBadge status={m.status} />
                </div>
                <p className="mt-1 text-xs text-foreground/50">
                  {new Date(m.matchDate).toLocaleString()}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <input
                    type="number"
                    min={0}
                    placeholder="0"
                    value={scores[m._id]?.a ?? ""}
                    onChange={(e) =>
                      setScores((s) => ({
                        ...s,
                        [m._id]: { a: e.target.value, b: s[m._id]?.b ?? "" },
                      }))
                    }
                    className="w-16 rounded-md border border-border bg-background px-2 py-2 text-center text-sm focus:outline-none focus:ring-2 focus:ring-amber"
                  />
                  <span className="text-foreground/40">:</span>
                  <input
                    type="number"
                    min={0}
                    placeholder="0"
                    value={scores[m._id]?.b ?? ""}
                    onChange={(e) =>
                      setScores((s) => ({
                        ...s,
                        [m._id]: { a: s[m._id]?.a ?? "", b: e.target.value },
                      }))
                    }
                    className="w-16 rounded-md border border-border bg-background px-2 py-2 text-center text-sm focus:outline-none focus:ring-2 focus:ring-amber"
                  />
                  <Button
                    onClick={() => publishResult(m._id)}
                    isLoading={submittingId === m._id}
                    size="sm"
                  >
                    Publish result
                  </Button>
                </div>
                {feedback[m._id] && (
                  <p className="mt-2 text-sm text-foreground/70">
                    {feedback[m._id]}
                  </p>
                )}
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
