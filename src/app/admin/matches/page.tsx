"use client";

import { useEffect, useState, FormEvent } from "react";
import { Navbar } from "@/components/Navbar";
import { Card, Input } from "@/components/ui/Card";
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
  stage?: string;
  venue?: string;
  status: "upcoming" | "live" | "finished";
}

const emptyForm = {
  teamA: "",
  teamACode: "",
  teamB: "",
  teamBCode: "",
  matchDate: "",
  stage: "",
  venue: "",
};

export default function AdminMatchesPage() {
  const { user, loading: userLoading } = useAuth();
  const [matches, setMatches] = useState<MatchDoc[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  async function loadMatches() {
    const res = await fetch("/api/matches");
    const json = await res.json();
    setMatches(json.data?.matches || []);
    setLoading(false);
  }

  useEffect(() => {
    if (user?.role === "admin") loadMatches();
  }, [user]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ...form,
          matchDate: new Date(form.matchDate).toISOString(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not create match.");
        return;
      }
      setSuccess("Fixture created.");
      setForm(emptyForm);
      await loadMatches();
    } catch {
      setError("Something went wrong.");
    } finally {
      setSubmitting(false);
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
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
        <h1 className="font-display text-3xl tracking-tight">
          Manage fixtures
        </h1>

        <Card className="mt-6 p-6">
          <h2 className="font-display text-lg tracking-wide">
            Create a fixture
          </h2>
          {error && <p className="mt-3 text-sm text-alert">{error}</p>}
          {success && (
            <p className="mt-3 text-sm text-pitch dark:text-amber">{success}</p>
          )}
          <form onSubmit={handleSubmit} className="mt-4 grid gap-4 sm:grid-cols-2">
            <Input
              label="Team A name"
              value={form.teamA}
              onChange={(e) => setForm((f) => ({ ...f, teamA: e.target.value }))}
              required
            />
            <Input
              label="Team A code (e.g. BRA)"
              value={form.teamACode}
              onChange={(e) =>
                setForm((f) => ({ ...f, teamACode: e.target.value.toUpperCase() }))
              }
              maxLength={5}
              required
            />
            <Input
              label="Team B name"
              value={form.teamB}
              onChange={(e) => setForm((f) => ({ ...f, teamB: e.target.value }))}
              required
            />
            <Input
              label="Team B code (e.g. ARG)"
              value={form.teamBCode}
              onChange={(e) =>
                setForm((f) => ({ ...f, teamBCode: e.target.value.toUpperCase() }))
              }
              maxLength={5}
              required
            />
            <Input
              label="Match date & time"
              type="datetime-local"
              value={form.matchDate}
              onChange={(e) => setForm((f) => ({ ...f, matchDate: e.target.value }))}
              required
            />
            <Input
              label="Stage (optional)"
              value={form.stage}
              onChange={(e) => setForm((f) => ({ ...f, stage: e.target.value }))}
              placeholder="Group A, Quarter Final..."
            />
            <Input
              label="Venue (optional)"
              value={form.venue}
              onChange={(e) => setForm((f) => ({ ...f, venue: e.target.value }))}
              wrapperClassName="sm:col-span-2"
            />
            <Button type="submit" isLoading={submitting} className="sm:col-span-2">
              Create fixture
            </Button>
          </form>
        </Card>

        <div className="pitch-rule mt-10 mb-5" />
        <h2 className="font-display text-xl tracking-wide">All fixtures</h2>

        {loading ? (
          <p className="mt-4 text-sm text-foreground/60">Loading…</p>
        ) : (
          <div className="mt-4 grid gap-3">
            {matches.map((m) => (
              <Card key={m._id} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-2 text-sm">
                  <span>{flagFor(m.teamACode)}</span>
                  <span>{m.teamA}</span>
                  <span className="text-foreground/40">vs</span>
                  <span>{m.teamB}</span>
                  <span>{flagFor(m.teamBCode)}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-foreground/60">
                  <span>{new Date(m.matchDate).toLocaleString()}</span>
                  <StatusBadge status={m.status} />
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
