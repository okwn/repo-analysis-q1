import Link from "next/link";
import {
  getRepositories,
  getScorecard,
  getAnalysisRuns,
  getFullReport,
  getWorkspaces,
  getWorkspaceSummary,
} from "@/lib/api";
import { RepositoryTable } from "@/components/repos/RepositoryTable";
import { StatCard } from "@/components/dashboard/StatCard";
import { RiskSummaryCard } from "@/components/dashboard/RiskSummaryCard";
import { ScoreBadge } from "@/components/ui/ScoreBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { ChartPlaceholder } from "@/components/dashboard/ChartPlaceholder";
import { WorkspaceHealthOverview } from "@/components/workspace/WorkspaceHealthOverview";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  let repos: Awaited<ReturnType<typeof getRepositories>> = [];
  const scorecardMap = new Map<string, { overall: number } | null>();
  let recentRuns: Awaited<ReturnType<typeof getAnalysisRuns>>[] = [];
  let allFindings: Awaited<ReturnType<typeof getFullReport>>["findings"] = [];

  let workspaceSummary: Awaited<ReturnType<typeof getWorkspaceSummary>> | null =
    null;

  try {
    repos = await getRepositories();
  } catch (e) {
    console.error("Failed to fetch repos:", e);
  }

  try {
    const workspaces = await getWorkspaces();
    if (workspaces.length > 0) {
      workspaceSummary = await getWorkspaceSummary(workspaces[0].id);
    }
  } catch (e) {
    console.error("Failed to fetch workspace summary:", e);
  }

  if (repos.length > 0) {
    const scorecards = await Promise.all(
      repos.map((r) => getScorecard(r.id).catch(() => null))
    );
    repos.forEach((r, i) => scorecardMap.set(r.id, scorecards[i]));

    const runsPerRepo = await Promise.all(
      repos.map((r) => getAnalysisRuns(r.id).catch(() => []))
    );
    recentRuns = runsPerRepo;
    const merged = runsPerRepo.flat().sort(
      (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
    );

    const latestWithReport = merged.find((r) => r.status === "COMPLETED");
    if (latestWithReport) {
      try {
        const report = await getFullReport(latestWithReport.id);
        allFindings = report.findings ?? [];
      } catch {
        // ignore
      }
    }
  }

  const avgScore =
    scorecardMap.size > 0
      ? Math.round(
          [...scorecardMap.values()]
            .filter((s): s is { overall: number } => s != null)
            .reduce((a, s) => a + s.overall, 0) /
            [...scorecardMap.values()].filter(Boolean).length
        )
  : null;

  const criticalCount = allFindings.filter(
    (f) => f.severity.toLowerCase() === "critical"
  ).length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Repository health and analysis overview
        </p>
      </div>

      {workspaceSummary && (
        <section>
          <WorkspaceHealthOverview summary={workspaceSummary} />
        </section>
      )}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Repositories"
          value={repos.length}
          subtext="Tracked"
        />
        <StatCard
          label="Avg. health"
          value={avgScore != null ? `${avgScore}` : "—"}
          subtext="Across analyzed repos"
        />
        <StatCard
          label="Critical findings"
          value={criticalCount}
          subtext="Requires attention"
        />
        <StatCard
          label="Last analyzed"
          value={
            recentRuns.flat().find((r) => r.status === "COMPLETED")
              ? "Recent"
              : "—"
          }
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="mb-4 text-sm font-semibold text-slate-900">
            Repositories
          </h2>
          <RepositoryTable repositories={repos} scorecards={scorecardMap} />
        </div>
        <div>
          <h2 className="mb-4 text-sm font-semibold text-slate-900">
            Top risks
          </h2>
          <RiskSummaryCard findings={allFindings} limit={5} />
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="mb-4 text-sm font-semibold text-slate-900">
            Recent analysis runs
          </h2>
        {recentRuns.flat().length === 0 ? (
          <EmptyState
            title="No analysis runs"
            description="Trigger an analysis from a repository page to see runs here."
          />
        ) : (
          <div className="space-y-2">
            {recentRuns
              .flat()
              .sort(
                (a, b) =>
                  new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
              )
              .slice(0, 5)
              .map((run) => (
                <Link
                  key={run.id}
                  href={`/repos/${run.repositoryId}?run=${run.id}`}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 transition hover:border-slate-300"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex rounded px-2 py-0.5 text-xs font-medium ${
                        run.status === "COMPLETED"
                          ? "bg-emerald-100 text-emerald-800"
                          : run.status === "FAILED"
                            ? "bg-rose-100 text-rose-800"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {run.status}
                    </span>
                    <span className="text-sm text-slate-600">
                      {repos.find((r) => r.id === run.repositoryId)?.fullName ??
                        run.repositoryId}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(run.startedAt).toLocaleDateString()}
                    </span>
                  </div>
                  {run.scoreCard && (
                    <ScoreBadge score={run.scoreCard.overall} size="sm" />
                  )}
                </Link>
              ))}
          </div>
        )}
        </div>
        <div>
          <ChartPlaceholder
            title="Score trend"
            description="Score over time (placeholder for future chart)"
          />
        </div>
      </section>
    </div>
  );
}
