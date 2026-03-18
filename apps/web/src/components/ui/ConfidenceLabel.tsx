interface ConfidenceLabelProps {
  confidence: number;
  size?: "sm" | "md";
}

export function ConfidenceLabel({ confidence, size = "sm" }: ConfidenceLabelProps) {
  const pct = Math.round(confidence * 100);
  const level =
    pct >= 90 ? "High" : pct >= 70 ? "Medium" : "Low";
  const color =
    pct >= 90 ? "text-emerald-600" : pct >= 70 ? "text-amber-600" : "text-slate-500";

  return (
    <span
      className={`${size === "sm" ? "text-xs" : "text-sm"} ${color}`}
      title={`Confidence: ${pct}%`}
    >
      {level} confidence
    </span>
  );
}
