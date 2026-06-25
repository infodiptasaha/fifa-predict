"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Card, Input } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface FieldErrors {
  [key: string]: string[] | undefined;
}

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    setFormError(null);
    setSuccess(null);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();

      if (!res.ok) {
        if (json.details?.fieldErrors) {
          setErrors(json.details.fieldErrors);
        }
        setFormError(json.error || "Registration failed.");
        return;
      }

      setSuccess(json.data.message);
      setTimeout(() => router.push("/login"), 2500);
    } catch {
      setFormError("Something went wrong. Please try again.");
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
            Join the league
          </h1>
          <p className="mt-1 text-sm text-foreground/60">
            Create your account to start predicting World Cup matches.
          </p>

          {formError && (
            <div className="mt-4 rounded-md bg-alert/10 px-3 py-2 text-sm text-alert">
              {formError}
            </div>
          )}
          {success && (
            <div className="mt-4 rounded-md bg-pitch/10 px-3 py-2 text-sm text-pitch dark:bg-amber/10 dark:text-amber">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <Input
              label="Full name"
              value={form.fullName}
              onChange={(e) => update("fullName", e.target.value)}
              error={errors.fullName?.[0]}
              required
              autoComplete="name"
            />
            <Input
              label="Username"
              value={form.username}
              onChange={(e) => update("username", e.target.value)}
              error={errors.username?.[0]}
              required
              autoComplete="username"
              placeholder="lowercase, numbers, underscores"
            />
            <Input
              label="Email address"
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              error={errors.email?.[0]}
              required
              autoComplete="email"
            />
            <Input
              label="Password"
              type="password"
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              error={errors.password?.[0]}
              required
              autoComplete="new-password"
              placeholder="8+ chars, upper & lowercase, a number"
            />
            <Input
              label="Confirm password"
              type="password"
              value={form.confirmPassword}
              onChange={(e) => update("confirmPassword", e.target.value)}
              error={errors.confirmPassword?.[0]}
              required
              autoComplete="new-password"
            />
            <Button type="submit" size="lg" isLoading={loading} className="mt-2">
              Create account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-foreground/60">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-pitch dark:text-amber">
              Log in
            </Link>
          </p>
        </Card>
      </main>
    </div>
  );
}
