interface ScoreBadgeProps {
  score: number;
  label?: string;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

function getScoreColor(score: number): string {
  if (score >= 80) return "bg-emerald-100 text-emerald-800 border-emerald-200";
  if (score >= 60) return "bg-amber-100 text-amber-800 border-amber-200";
  return "bg-rose-100 text-rose-800 border-rose-200";
}

export function ScoreBadge({
  score,
  label,
  size = "md",
  showLabel = false,
}: ScoreBadgeProps) {
  const color = getScoreColor(score);
  const sizeClasses =
    size === "sm"
      ? "text-xs px-2 py-0.5"
      : size === "lg"
        ? "text-lg px-4 py-1.5 font-semibold"
        : "text-sm px-2.5 py-1 font-medium";

  return (
    <span
      className={`inline-flex items-center rounded-md border ${color} ${sizeClasses}`}
      title={label}
    >
      {score}
      {showLabel && label && (
        <span className="ml-1.5 font-normal opacity-90">/ 100</span>
      )}
    </span>
  );
}
