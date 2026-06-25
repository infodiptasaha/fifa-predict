"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/contexts/AuthContext";
import clsx from "clsx";

interface UserRow {
  _id: string;
  fullName: string;
  username: string;
  email: string;
  role: "user" | "admin";
  isActive: boolean;
  isVerified: boolean;
  totalPoints: number;
}

export default function AdminUsersPage() {
  const { user, loading: userLoading } = useAuth();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function loadUsers() {
    const res = await fetch("/api/admin/users", { credentials: "include" });
    const json = await res.json();
    setUsers(json.data?.users || []);
    setLoading(false);
  }

  useEffect(() => {
    if (user?.role === "admin") loadUsers();
  }, [user]);

  async function toggleActive(targetUser: UserRow) {
    setBusyId(targetUser._id);
    try {
      await fetch(`/api/admin/users/${targetUser._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isActive: !targetUser.isActive }),
      });
      await loadUsers();
    } finally {
      setBusyId(null);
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
          Manage users
        </h1>
        <div className="pitch-rule mt-6 mb-5" />

        {loading ? (
          <p className="text-sm text-foreground/60">Loading…</p>
        ) : (
          <Card className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-pitch text-chalk">
                <tr>
                  <th className="px-4 py-3 text-left font-display text-xs tracking-wide">User</th>
                  <th className="px-4 py-3 text-left font-display text-xs tracking-wide">Role</th>
                  <th className="px-4 py-3 text-left font-display text-xs tracking-wide">Status</th>
                  <th className="px-4 py-3 text-right font-display text-xs tracking-wide">Points</th>
                  <th className="px-4 py-3 text-right font-display text-xs tracking-wide">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="px-4 py-3">
                      <div className="font-medium">{u.fullName}</div>
                      <div className="text-xs text-foreground/50">
                        @{u.username} · {u.email}
                      </div>
                    </td>
                    <td className="px-4 py-3 capitalize text-foreground/70">{u.role}</td>
                    <td className="px-4 py-3">
                      <span
                        className={clsx(
                          "rounded-full px-2.5 py-1 text-xs font-semibold",
                          u.isActive
                            ? "bg-pitch/10 text-pitch dark:bg-amber/10 dark:text-amber"
                            : "bg-alert/15 text-alert"
                        )}
                      >
                        {u.isActive ? "Active" : "Blocked"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">{u.totalPoints}</td>
                    <td className="px-4 py-3 text-right">
                      {u._id !== user.id && (
                        <Button
                          size="sm"
                          variant={u.isActive ? "danger" : "secondary"}
                          isLoading={busyId === u._id}
                          onClick={() => toggleActive(u)}
                        >
                          {u.isActive ? "Block" : "Activate"}
                        </Button>
                      )}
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
