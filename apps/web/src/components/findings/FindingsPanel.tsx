import type { Finding } from "@/lib/api";
import { SeverityBadge } from "@/components/ui/SeverityBadge";
import { EmptyState } from "@/components/ui/EmptyState";

interface FindingsPanelProps {
  findings: Finding[];
  title?: string;
  categoryFilter?: string;
}

export function FindingsPanel({
  findings,
  title = "Findings",
  categoryFilter,
}: FindingsPanelProps) {
  const filtered = categoryFilter
    ? findings.filter((f) => f.category === categoryFilter)
    : findings;

  if (filtered.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-4 py-3">
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        </div>
        <div className="p-6">
          <EmptyState
            title="No findings"
            description={
              categoryFilter
                ? `No ${categoryFilter} findings in this analysis.`
                : "No findings reported."
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-4 py-3">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <p className="mt-0.5 text-xs text-slate-500">
          {filtered.length} finding{filtered.length !== 1 ? "s" : ""}
        </p>
      </div>
      <ul className="divide-y divide-slate-100">
        {filtered.map((f) => (
          <li key={f.id} className="px-4 py-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-900">{f.title}</p>
                <p className="mt-1 text-sm text-slate-600">{f.description}</p>
                {f.suggestion && (
                  <p className="mt-2 text-xs text-slate-500">
                    <span className="font-medium">Suggestion:</span> {f.suggestion}
                  </p>
                )}
              </div>
              <SeverityBadge severity={f.severity} size="sm" />
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-xs text-slate-400">{f.category}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
