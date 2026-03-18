interface StatusBadgeProps {
  status: string;
}

const statusStyles: Record<string, string> = {
  COMPLETED: "bg-emerald-100 text-emerald-800",
  QUEUED: "bg-slate-100 text-slate-600",
  SYNCING: "bg-sky-100 text-sky-700",
  ANALYZING: "bg-sky-100 text-sky-700",
  SCORING: "bg-sky-100 text-sky-700",
  FAILED: "bg-rose-100 text-rose-800",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const style = statusStyles[status] ?? "bg-slate-100 text-slate-600";
  const label = status.charAt(0) + status.slice(1).toLowerCase();

  return (
    <span
      className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium ${style}`}
    >
      {label}
    </span>
  );
}
