interface TrendIndicatorProps {
  direction: "up" | "down" | "neutral";
  value?: string | number;
}

export function TrendIndicator({ direction, value }: TrendIndicatorProps) {
  const config = {
    up: { icon: "↑", color: "text-emerald-600", label: "Improved" },
    down: { icon: "↓", color: "text-rose-600", label: "Declined" },
    neutral: { icon: "→", color: "text-slate-500", label: "Unchanged" },
  }[direction];

  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium ${config.color}`}>
      <span>{config.icon}</span>
      {value != null && <span>{value}</span>}
    </span>
  );
}
