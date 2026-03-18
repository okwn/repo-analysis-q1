interface SeverityBadgeProps {
  severity: string;
  size?: "sm" | "md";
}

const severityStyles: Record<string, string> = {
  critical: "bg-rose-100 text-rose-800 border-rose-200",
  warning: "bg-amber-100 text-amber-800 border-amber-200",
  info: "bg-sky-100 text-sky-800 border-sky-200",
};

export function SeverityBadge({ severity, size = "md" }: SeverityBadgeProps) {
  const key = severity.toLowerCase();
  const style = severityStyles[key] ?? "bg-slate-100 text-slate-700 border-slate-200";
  const sizeClass = size === "sm" ? "text-xs px-1.5 py-0.5" : "text-xs px-2 py-0.5";

  return (
    <span
      className={`inline-flex items-center rounded border font-medium capitalize ${style} ${sizeClass}`}
    >
      {severity}
    </span>
  );
}
