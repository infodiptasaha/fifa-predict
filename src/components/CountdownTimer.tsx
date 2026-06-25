"use client";

import { useEffect, useState } from "react";

function getTimeParts(target: Date) {
  const diff = target.getTime() - Date.now();
  if (diff <= 0) return null;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export function CountdownTimer({ matchDate }: { matchDate: string | Date }) {
  const targetTime = new Date(matchDate).getTime();
  const [parts, setParts] = useState(() => getTimeParts(new Date(targetTime)));

  useEffect(() => {
    const interval = setInterval(() => {
      setParts(getTimeParts(new Date(targetTime)));
    }, 1000);
    return () => clearInterval(interval);
  }, [targetTime]);

  if (!parts) {
    return (
      <span className="text-xs font-semibold uppercase tracking-wide text-alert">
        Kickoff passed
      </span>
    );
  }

  return (
    <div className="flex items-center gap-1 font-display text-xs tracking-wide">
      {parts.days > 0 && (
        <Unit value={parts.days} label="d" />
      )}
      <Unit value={parts.hours} label="h" />
      <Unit value={parts.minutes} label="m" />
      <Unit value={parts.seconds} label="s" />
    </div>
  );
}

function Unit({ value, label }: { value: number; label: string }) {
  return (
    <span className="scoreboard-digit px-1.5 py-0.5 text-[11px]">
      {String(value).padStart(2, "0")}
      <span className="ml-0.5 text-amber/70">{label}</span>
    </span>
  );
}
