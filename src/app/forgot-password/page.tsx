"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Card, Input } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Something went wrong.");
        return;
      }
      setMessage(json.data.message);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md p-8">
          <h1 className="font-display text-2xl tracking-wide">
            Reset your password
          </h1>
          <p className="mt-1 text-sm text-foreground/60">
            Enter the email associated with your account and we&apos;ll send
            a reset link.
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
              label="Email address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
            <Button type="submit" size="lg" isLoading={loading}>
              Send reset link
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-foreground/60">
            <Link href="/login" className="font-semibold text-pitch dark:text-amber">
              Back to login
            </Link>
          </p>
        </Card>
      </main>
    </div>
  );
}
