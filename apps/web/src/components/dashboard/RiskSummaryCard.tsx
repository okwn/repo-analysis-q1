import type { Finding } from "@/lib/api";
import { SeverityBadge } from "@/components/ui/SeverityBadge";

interface RiskSummaryCardProps {
  findings: Finding[];
  title?: string;
  limit?: number;
}

export function RiskSummaryCard({
  findings,
  title = "Top risks",
  limit = 5,
}: RiskSummaryCardProps) {
  const critical = findings.filter((f) => f.severity.toLowerCase() === "critical");
  const warning = findings.filter((f) => f.severity.toLowerCase() === "warning");
  const top = [...critical, ...warning].slice(0, limit);

  if (top.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <p className="mt-2 text-sm text-slate-500">No critical or warning findings.</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-4 py-3">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <p className="mt-0.5 text-xs text-slate-500">
          {critical.length} critical, {warning.length} warning
        </p>
      </div>
      <ul className="divide-y divide-slate-100">
        {top.map((f) => (
          <li key={f.id} className="px-4 py-2.5">
            <p className="text-sm font-medium text-slate-900">{f.title}</p>
            <div className="mt-1 flex items-center gap-2">
              <SeverityBadge severity={f.severity} size="sm" />
              <span className="text-xs text-slate-400">{f.category}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
