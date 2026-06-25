"use client";

import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/contexts/AuthContext";
import { CalendarPlus, ClipboardCheck, Users } from "lucide-react";

export default function AdminPage() {
  const { user, loading } = useAuth();

  if (loading) return null;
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
        <h1 className="font-display text-3xl tracking-tight">Admin panel</h1>
        <p className="mt-1 text-sm text-foreground/60">
          Manage fixtures, publish results, and oversee the league.
        </p>

        <div className="pitch-rule mt-6 mb-6" />

        <div className="grid gap-4 sm:grid-cols-3">
          <AdminLink
            href="/admin/matches"
            icon={<CalendarPlus className="h-5 w-5" />}
            title="Manage fixtures"
            text="Create and edit matches."
          />
          <AdminLink
            href="/admin/results"
            icon={<ClipboardCheck className="h-5 w-5" />}
            title="Publish results"
            text="Enter final scores and trigger scoring."
          />
          <AdminLink
            href="/admin/users"
            icon={<Users className="h-5 w-5" />}
            title="Manage users"
            text="Block, activate, or promote users."
          />
        </div>
      </main>
    </div>
  );
}

function AdminLink({
  href,
  icon,
  title,
  text,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <Link href={href}>
      <Card className="h-full p-5 transition-colors hover:border-amber">
        <span className="text-amber-deep dark:text-amber">{icon}</span>
        <h3 className="mt-3 font-display text-lg tracking-wide">{title}</h3>
        <p className="mt-1 text-sm text-foreground/65">{text}</p>
      </Card>
    </Link>
  );
}
