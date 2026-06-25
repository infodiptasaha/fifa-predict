"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeProvider";
import { Button } from "@/components/ui/Button";
import { Sun, Moon, Menu, X, Trophy } from "lucide-react";
import clsx from "clsx";

const navLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/predictions", label: "Predict" },
  { href: "/results", label: "My Results" },
  { href: "/leaderboard", label: "Leaderboard" },
];

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-pitch-deep text-chalk">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-display text-xl tracking-wide">
          <Trophy className="h-6 w-6 text-amber" />
          FIFA <span className="text-amber">PREDICT</span>
        </Link>

        {user && (
          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={clsx(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  pathname?.startsWith(link.href)
                    ? "bg-amber text-pitch-deep"
                    : "text-chalk/80 hover:bg-chalk/10 hover:text-chalk"
                )}
              >
                {link.label}
              </Link>
            ))}
            {user.role === "admin" && (
              <Link
                href="/admin"
                className={clsx(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  pathname?.startsWith("/admin")
                    ? "bg-amber text-pitch-deep"
                    : "text-chalk/80 hover:bg-chalk/10 hover:text-chalk"
                )}
              >
                Admin
              </Link>
            )}
          </nav>
        )}

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="rounded-md p-2 text-chalk/80 hover:bg-chalk/10 hover:text-chalk"
          >
            {theme === "dark" ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
          </button>

          {!loading && user && (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/profile"
                className="rounded-md px-3 py-2 text-sm font-medium text-chalk/80 hover:bg-chalk/10 hover:text-chalk"
              >
                {user.username}
              </Link>
              <Button variant="secondary" size="sm" onClick={handleLogout} className="border-chalk/40 text-chalk hover:bg-chalk/10">
                Log out
              </Button>
            </div>
          )}

          {!loading && !user && (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login">
                <Button variant="ghost" size="sm" className="text-chalk hover:bg-chalk/10">
                  Log in
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="primary" size="sm">
                  Join the league
                </Button>
              </Link>
            </div>
          )}

          <button
            className="rounded-md p-2 text-chalk md:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-chalk/10 bg-pitch-deep px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {user &&
              navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md px-3 py-2.5 text-sm font-medium text-chalk/90 hover:bg-chalk/10"
                >
                  {link.label}
                </Link>
              ))}
            {user?.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm font-medium text-chalk/90 hover:bg-chalk/10"
              >
                Admin
              </Link>
            )}
            {user ? (
              <button
                onClick={handleLogout}
                className="mt-1 rounded-md px-3 py-2.5 text-left text-sm font-medium text-alert hover:bg-chalk/10"
              >
                Log out
              </button>
            ) : (
              <div className="mt-1 flex flex-col gap-2">
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="secondary" className="w-full border-chalk/40 text-chalk">
                    Log in
                  </Button>
                </Link>
                <Link href="/register" onClick={() => setMobileOpen(false)}>
                  <Button variant="primary" className="w-full">
                    Join the league
                  </Button>
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
