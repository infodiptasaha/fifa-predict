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

// Converts an ISO date string to the format <input type="datetime-local">
// expects (YYYY-MM-DDTHH:mm), in the browser's local time zone.
function toDatetimeLocalValue(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function AdminMatchesPage() {
  const { user, loading: userLoading } = useAuth();
  const [matches, setMatches] = useState<MatchDoc[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  // Edit state: which match is currently being edited, and its draft form.
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState(emptyForm);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Delete state: id pending confirmation, and which one is in-flight.
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [rowError, setRowError] = useState<Record<string, string>>({});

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

  function startEdit(m: MatchDoc) {
    setConfirmDeleteId(null);
    setEditError(null);
    setEditingId(m._id);
    setEditForm({
      teamA: m.teamA,
      teamACode: m.teamACode,
      teamB: m.teamB,
      teamBCode: m.teamBCode,
      matchDate: toDatetimeLocalValue(m.matchDate),
      stage: m.stage || "",
      venue: m.venue || "",
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setEditError(null);
  }

  async function saveEdit(id: string) {
    setEditSubmitting(true);
    setEditError(null);
    try {
      const res = await fetch(`/api/matches/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ...editForm,
          matchDate: new Date(editForm.matchDate).toISOString(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setEditError(json.error || "Could not update match.");
        return;
      }
      setEditingId(null);
      await loadMatches();
    } catch {
      setEditError("Something went wrong.");
    } finally {
      setEditSubmitting(false);
    }
  }

  async function confirmAndDelete(id: string) {
    setDeletingId(id);
    setRowError((r) => ({ ...r, [id]: "" }));
    try {
      const res = await fetch(`/api/matches/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json();
      if (!res.ok) {
        setRowError((r) => ({ ...r, [id]: json.error || "Could not delete match." }));
        return;
      }
      setConfirmDeleteId(null);
      await loadMatches();
    } catch {
      setRowError((r) => ({ ...r, [id]: "Something went wrong." }));
    } finally {
      setDeletingId(null);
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
        ) : matches.length === 0 ? (
          <Card className="mt-4 p-6 text-sm text-foreground/60">
            No fixtures yet. Create one above.
          </Card>
        ) : (
          <div className="mt-4 grid gap-3">
            {matches.map((m) =>
              editingId === m._id ? (
                <Card key={m._id} className="p-5">
                  <h3 className="font-display text-sm tracking-wide text-foreground/70">
                    Editing fixture
                  </h3>
                  {editError && (
                    <p className="mt-2 text-sm text-alert">{editError}</p>
                  )}
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <Input
                      label="Team A name"
                      value={editForm.teamA}
                      onChange={(e) =>
                        setEditForm((f) => ({ ...f, teamA: e.target.value }))
                      }
                    />
                    <Input
                      label="Team A code"
                      value={editForm.teamACode}
                      onChange={(e) =>
                        setEditForm((f) => ({
                          ...f,
                          teamACode: e.target.value.toUpperCase(),
                        }))
                      }
                      maxLength={5}
                    />
                    <Input
                      label="Team B name"
                      value={editForm.teamB}
                      onChange={(e) =>
                        setEditForm((f) => ({ ...f, teamB: e.target.value }))
                      }
                    />
                    <Input
                      label="Team B code"
                      value={editForm.teamBCode}
                      onChange={(e) =>
                        setEditForm((f) => ({
                          ...f,
                          teamBCode: e.target.value.toUpperCase(),
                        }))
                      }
                      maxLength={5}
                    />
                    <Input
                      label="Match date & time"
                      type="datetime-local"
                      value={editForm.matchDate}
                      onChange={(e) =>
                        setEditForm((f) => ({ ...f, matchDate: e.target.value }))
                      }
                    />
                    <Input
                      label="Stage"
                      value={editForm.stage}
                      onChange={(e) =>
                        setEditForm((f) => ({ ...f, stage: e.target.value }))
                      }
                    />
                    <Input
                      label="Venue"
                      value={editForm.venue}
                      onChange={(e) =>
                        setEditForm((f) => ({ ...f, venue: e.target.value }))
                      }
                      wrapperClassName="sm:col-span-2"
                    />
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button
                      size="sm"
                      isLoading={editSubmitting}
                      onClick={() => saveEdit(m._id)}
                    >
                      Save changes
                    </Button>
                    <Button size="sm" variant="secondary" onClick={cancelEdit}>
                      Cancel
                    </Button>
                  </div>
                </Card>
              ) : (
                <Card key={m._id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2 text-sm">
                    <span>{flagFor(m.teamACode)}</span>
                    <span>{m.teamA}</span>
                    <span className="text-foreground/40">vs</span>
                    <span>{m.teamB}</span>
                    <span>{flagFor(m.teamBCode)}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-foreground/60">
                    <span>{new Date(m.matchDate).toLocaleString()}</span>
                    {m.stage && <span className="text-foreground/40">· {m.stage}</span>}
                    <StatusBadge status={m.status} />
                  </div>
                  <div className="flex items-center gap-2">
                    {confirmDeleteId === m._id ? (
                      <>
                        <span className="text-xs text-alert">Delete this fixture?</span>
                        <Button
                          size="sm"
                          variant="danger"
                          isLoading={deletingId === m._id}
                          onClick={() => confirmAndDelete(m._id)}
                        >
                          Confirm
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button size="sm" variant="secondary" onClick={() => startEdit(m)}>
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => setConfirmDeleteId(m._id)}
                        >
                          Delete
                        </Button>
                      </>
                    )}
                  </div>
                  {rowError[m._id] && (
                    <p className="w-full text-xs text-alert">{rowError[m._id]}</p>
                  )}
                </Card>
              )
            )}
          </div>
        )}
      </main>
    </div>
  );
}
