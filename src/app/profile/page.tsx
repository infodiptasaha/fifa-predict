"use client";

import { useState, FormEvent, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Card, Input } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/contexts/AuthContext";

export default function ProfilePage() {
  const { user, loading: userLoading, refresh } = useAuth();
  const [fullName, setFullName] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) setFullName(user.fullName);
  }, [user]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ fullName }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not update profile.");
        return;
      }
      setMessage(json.data.message);
      await refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (userLoading) return null;
  if (!user) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex flex-1 items-center justify-center text-sm text-foreground/60">
          Please log in to view your profile.
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md p-8">
          <h1 className="font-display text-2xl tracking-wide">Profile</h1>
          <p className="mt-1 text-sm text-foreground/60">
            @{user.username} · {user.email}
          </p>

          {message && (
            <div className="mt-4 rounded-md bg-pitch/10 px-3 py-2 text-sm text-pitch dark:bg-amber/10 dark:text-amber">
              {message}
            </div>
          )}
          {error && (
            <div className="mt-4 rounded-md bg-alert/10 px-3 py-2 text-sm text-alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <Input
              label="Full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <Input label="Username" value={user.username} disabled />
            <Input label="Email" value={user.email} disabled />
            <Button type="submit" isLoading={saving} className="mt-2">
              Save changes
            </Button>
          </form>
        </Card>
      </main>
    </div>
  );
}
