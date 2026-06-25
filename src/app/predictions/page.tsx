"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/StatusBadge";
import { CountdownTimer } from "@/components/CountdownTimer";
import { useAuth } from "@/contexts/AuthContext";
import { flagFor } from "@/lib/flags";
import { Lock } from "lucide-react";
import clsx from "clsx";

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

interface PredictionDoc {
  _id: string;
  predictedWinner: "teamA" | "teamB" | "draw";
  predictedScoreA?: number;
  predictedScoreB?: number;
}

interface CommunityStats {
  total: number;
  percentages: { teamA: number; teamB: number; draw: number };
}

export default function PredictionsPage() {
  return (
    <Suspense fallback={null}>
      <PredictionsContent />
    </Suspense>
  );
}

function PredictionsContent() {
  const { user, loading: userLoading } = useAuth();
  const searchParams = useSearchParams();
  const highlightMatchId = searchParams.get("match");

  const [matches, setMatches] = useState<MatchDoc[]>([]);
  const [loading, setLoading] = useState(true);

  const loadMatches = useCallback(async () => {
    const res = await fetch("/api/matches?status=upcoming", {
      credentials: "include",
    });
    const json = await res.json();
    setMatches(json.data?.matches || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (user) loadMatches();
  }, [user, loadMatches]);

  if (userLoading) return null;
  if (!user) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex flex-1 items-center justify-center text-sm text-foreground/60">
          Please log in to make predictions.
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <h1 className="font-display text-3xl tracking-tight">Predictions</h1>
        <p className="mt-1 text-sm text-foreground/60">
          Submit your call before kickoff. Community stats unlock once you
          vote.
        </p>
        <div className="pitch-rule mt-5 mb-6" />

        {loading ? (
          <p className="text-sm text-foreground/60">Loading fixtures…</p>
        ) : matches.length === 0 ? (
          <Card className="p-6 text-sm text-foreground/60">
            No upcoming fixtures to predict right now.
          </Card>
        ) : (
          <div className="flex flex-col gap-5">
            {matches.map((m) => (
              <MatchPredictionCard
                key={m._id}
                match={m}
                highlighted={m._id === highlightMatchId}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function MatchPredictionCard({
  match,
  highlighted,
}: {
  match: MatchDoc;
  highlighted: boolean;
}) {
  const [myPrediction, setMyPrediction] = useState<PredictionDoc | null>(null);
  const [communityStats, setCommunityStats] = useState<CommunityStats | null>(
    null
  );
  const [winner, setWinner] = useState<"teamA" | "teamB" | "draw" | "">("");
  const [scoreA, setScoreA] = useState("");
  const [scoreB, setScoreB] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/predictions?matchId=${match._id}`, {
      credentials: "include",
    });
    const json = await res.json();
    setMyPrediction(json.data?.myPrediction || null);
    setCommunityStats(json.data?.communityStats || null);
    if (json.data?.myPrediction) {
      setWinner(json.data.myPrediction.predictedWinner);
      setScoreA(json.data.myPrediction.predictedScoreA?.toString() ?? "");
      setScoreB(json.data.myPrediction.predictedScoreB?.toString() ?? "");
    }
    setLoaded(true);
  }, [match._id]);

  useEffect(() => {
    load();
  }, [load]);

  const kickoffPassed = new Date(match.matchDate) <= new Date();
  const canEdit = !kickoffPassed && match.status === "upcoming";

  async function handleSubmit() {
    if (!winner) {
      setError("Pick a winner or draw first.");
      return;
    }
    setSubmitting(true);
    setError(null);
    setSavedMsg(null);

    const payload = {
      matchId: match._id,
      predictedWinner: winner,
      predictedScoreA: scoreA !== "" ? Number(scoreA) : undefined,
      predictedScoreB: scoreB !== "" ? Number(scoreB) : undefined,
    };

    try {
      const url = myPrediction
        ? `/api/predictions/${myPrediction._id}`
        : "/api/predictions";
      const method = myPrediction ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(
          myPrediction
            ? {
                predictedWinner: winner,
                predictedScoreA: payload.predictedScoreA,
                predictedScoreB: payload.predictedScoreB,
              }
            : payload
        ),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not save prediction.");
        return;
      }
      setSavedMsg(myPrediction ? "Prediction updated." : "Prediction submitted.");
      await load();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card
      className={clsx(
        "p-5",
        highlighted && "ring-2 ring-amber border-amber"
      )}
    >
      <div className="flex items-center justify-between text-xs uppercase tracking-wide text-foreground/50">
        <span>{match.stage || "Group Stage"}</span>
        <StatusBadge status={match.status} />
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="flex items-center gap-2 font-display text-base">
          <span className="text-2xl">{flagFor(match.teamACode)}</span>
          {match.teamA}
        </span>
        <span className="text-xs text-foreground/40">vs</span>
        <span className="flex items-center gap-2 font-display text-base">
          {match.teamB}
          <span className="text-2xl">{flagFor(match.teamBCode)}</span>
        </span>
      </div>

      <div className="mt-3 flex justify-center">
        <CountdownTimer matchDate={match.matchDate} />
      </div>

      <div className="pitch-rule my-4" />

      {!loaded ? (
        <p className="text-sm text-foreground/50">Loading…</p>
      ) : (
        <>
          {/* Winner / draw selector */}
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ["teamA", match.teamA],
                ["draw", "Draw"],
                ["teamB", match.teamB],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                disabled={!canEdit}
                onClick={() => setWinner(value)}
                className={clsx(
                  "rounded-md border px-2 py-2.5 text-sm font-semibold transition-colors",
                  winner === value
                    ? "border-amber bg-amber text-pitch-deep"
                    : "border-border hover:bg-foreground/5",
                  !canEdit && "cursor-not-allowed opacity-60"
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Optional exact score */}
          <div className="mt-4 flex items-center justify-center gap-3">
            <input
              type="number"
              min={0}
              max={20}
              disabled={!canEdit}
              value={scoreA}
              onChange={(e) => setScoreA(e.target.value)}
              placeholder="—"
              className="w-16 rounded-md border border-border bg-background px-2 py-2 text-center text-sm focus:outline-none focus:ring-2 focus:ring-amber"
            />
            <span className="text-foreground/40">:</span>
            <input
              type="number"
              min={0}
              max={20}
              disabled={!canEdit}
              value={scoreB}
              onChange={(e) => setScoreB(e.target.value)}
              placeholder="—"
              className="w-16 rounded-md border border-border bg-background px-2 py-2 text-center text-sm focus:outline-none focus:ring-2 focus:ring-amber"
            />
            <span className="text-xs text-foreground/50">
              (optional — exact score = 5 pts)
            </span>
          </div>

          {error && <p className="mt-3 text-sm text-alert">{error}</p>}
          {savedMsg && (
            <p className="mt-3 text-sm text-pitch dark:text-amber">{savedMsg}</p>
          )}

          {canEdit && (
            <Button
              onClick={handleSubmit}
              isLoading={submitting}
              className="mt-4 w-full"
            >
              {myPrediction ? "Update prediction" : "Submit prediction"}
            </Button>
          )}
          {!canEdit && !myPrediction && (
            <p className="mt-4 text-center text-sm text-foreground/50">
              Predictions are closed for this match.
            </p>
          )}

          {/* Privacy-gated community stats */}
          <div className="mt-5 border-t border-border pt-4">
            {!myPrediction ? (
              <div className="flex items-center gap-2 text-sm text-foreground/50">
                <Lock className="h-4 w-4" />
                Submit your prediction to see community stats.
              </div>
            ) : communityStats ? (
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-foreground/50">
                  Community votes ({communityStats.total})
                </p>
                <div className="mt-2 flex flex-col gap-2">
                  <PercentBar label={match.teamA} pct={communityStats.percentages.teamA} />
                  <PercentBar label="Draw" pct={communityStats.percentages.draw} />
                  <PercentBar label={match.teamB} pct={communityStats.percentages.teamB} />
                </div>
              </div>
            ) : null}
          </div>
        </>
      )}
    </Card>
  );
}

function PercentBar({ label, pct }: { label: string; pct: number }) {
  return (
    <div>
      <div className="flex justify-between text-xs text-foreground/60">
        <span>{label}</span>
        <span className="font-semibold">{pct}%</span>
      </div>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-foreground/10">
        <div
          className="h-full bg-amber-deep dark:bg-amber"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
