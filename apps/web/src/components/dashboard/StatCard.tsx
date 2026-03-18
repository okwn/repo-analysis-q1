interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  trend?: "up" | "down" | "neutral";
}

export function StatCard({ label, value, subtext, trend }: StatCardProps) {
  const trendIcon =
    trend === "up" ? "↑" : trend === "down" ? "↓" : null;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className="mt-1 flex items-baseline gap-2">
        <span className="text-2xl font-semibold text-slate-900">{value}</span>
        {trendIcon && (
          <span
            className={`text-sm ${
              trend === "up"
                ? "text-emerald-600"
                : trend === "down"
                  ? "text-rose-600"
                  : "text-slate-500"
            }`}
          >
            {trendIcon}
          </span>
        )}
      </p>
      {subtext && (
        <p className="mt-1 text-xs text-slate-500">{subtext}</p>
      )}
    </div>
  );
}
