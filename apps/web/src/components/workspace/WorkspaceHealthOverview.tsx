import Link from "next/link";
import type { WorkspaceSummary } from "@/lib/api";
import { ScoreBadge } from "@/components/ui/ScoreBadge";
import { StatCard } from "@/components/dashboard/StatCard";

interface WorkspaceHealthOverviewProps {
  summary: WorkspaceSummary;
}

export function WorkspaceHealthOverview({ summary }: WorkspaceHealthOverviewProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            {summary.workspaceName} — Health overview
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {summary.repositoryCount} repositories
          </p>
        </div>
        <Link
          href={`/workspaces/${summary.workspaceId}/members`}
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          Members →
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Average health"
          value={summary.averageHealthScore ?? "—"}
        />
        <StatCard
          label="High risk repos"
          value={summary.highRiskRepositories.length}
        />
        <StatCard
          label="Stale analysis"
          value={summary.staleRepositories.length}
        />
        <StatCard
          label="Declining"
          value={summary.decliningRepositories.length}
        />
      </div>

      {summary.highRiskRepositories.length > 0 && (
        <div className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-4 py-3">
            <h3 className="text-sm font-semibold text-slate-900">
              High risk repositories
            </h3>
          </div>
          <ul className="divide-y divide-slate-100">
            {summary.highRiskRepositories.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/repos/${r.id}`}
                  className="flex items-center justify-between px-4 py-3 hover:bg-slate-50/50"
                >
                  <span className="font-medium text-slate-900">{r.fullName}</span>
                  <div className="flex items-center gap-2">
                    {r.criticalFindings > 0 && (
                      <span className="text-xs text-rose-600">
                        {r.criticalFindings} critical
                      </span>
                    )}
                    <ScoreBadge score={r.overall} size="sm" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {summary.decliningRepositories.length > 0 && (
        <div className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-4 py-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Declining score
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Score dropped vs previous run
            </p>
          </div>
          <ul className="divide-y divide-slate-100">
            {summary.decliningRepositories.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/repos/${r.id}`}
                  className="flex items-center justify-between px-4 py-3 hover:bg-slate-50/50"
                >
                  <span className="font-medium text-slate-900">{r.fullName}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-rose-600">
                      {r.delta >= 0 ? "+" : ""}{r.delta}
                    </span>
                    <ScoreBadge score={r.latestOverall} size="sm" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {summary.staleRepositories.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50/50">
          <div className="border-b border-amber-200 px-4 py-3">
            <h3 className="text-sm font-semibold text-amber-900">
              Stale analysis
            </h3>
            <p className="mt-0.5 text-xs text-amber-700">
              Not analyzed in 7+ days
            </p>
          </div>
          <ul className="divide-y divide-amber-100">
            {summary.staleRepositories.map((r) => (
              <li key={r.id}>
                <Link
                  href={`/repos/${r.id}`}
                  className="flex items-center justify-between px-4 py-3 hover:bg-amber-50/50"
                >
                  <span className="font-medium text-slate-900">{r.fullName}</span>
                  <span className="text-xs text-slate-500">
                    {r.lastAnalyzedAt
                      ? `Last: ${new Date(r.lastAnalyzedAt).toLocaleDateString()}`
                      : "Never"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
