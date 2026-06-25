import clsx from "clsx";

type Status = "upcoming" | "live" | "finished" | "won" | "lost" | "pending";

const styles: Record<Status, string> = {
  upcoming: "bg-turf-line/20 text-foreground/70",
  live: "bg-alert/15 text-alert",
  finished: "bg-pitch/10 text-pitch dark:bg-chalk/10 dark:text-chalk",
  won: "bg-pitch text-chalk dark:bg-amber dark:text-pitch-deep",
  lost: "bg-alert/15 text-alert",
  pending: "bg-turf-line/20 text-foreground/70",
};

const labels: Record<Status, string> = {
  upcoming: "Upcoming",
  live: "● Live",
  finished: "Finished",
  won: "Won ✔",
  lost: "Lost ✖",
  pending: "Pending",
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-wide",
        styles[status]
      )}
    >
      {labels[status]}
    </span>
  );
}
