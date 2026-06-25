"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailContent />
    </Suspense>
  );
}

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const email = searchParams.get("email");

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  );
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token || !email) {
      setStatus("error");
      setMessage("This verification link is missing required information.");
      return;
    }

    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, email }),
    })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) {
          setStatus("error");
          setMessage(json.error || "Verification failed.");
          return;
        }
        setStatus("success");
        setMessage(json.data.message);
      })
      .catch(() => {
        setStatus("error");
        setMessage("Something went wrong. Please try again.");
      });
  }, [token, email]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md p-8 text-center">
          {status === "loading" && (
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-amber-deep dark:text-amber" />
          )}
          {status === "success" && (
            <CheckCircle2 className="mx-auto h-10 w-10 text-pitch dark:text-amber" />
          )}
          {status === "error" && (
            <XCircle className="mx-auto h-10 w-10 text-alert" />
          )}

          <h1 className="mt-4 font-display text-xl tracking-wide">
            {status === "loading" && "Verifying your email…"}
            {status === "success" && "Email verified"}
            {status === "error" && "Verification failed"}
          </h1>
          <p className="mt-2 text-sm text-foreground/65">{message}</p>

          {status !== "loading" && (
            <Link href="/login" className="mt-6 inline-block">
              <Button>Go to login</Button>
            </Link>
          )}
        </Card>
      </main>
    </div>
  );
}
