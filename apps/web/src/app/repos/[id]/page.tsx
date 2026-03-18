import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getRepository,
  getAnalysisRuns,
  getLatestAnalysis,
  getScorecard,
  getFullReport,
  getMyWorkspaceRole,
} from "@/lib/api";
import { TriggerAnalysisButton } from "@/components/TriggerAnalysisButton";
import { ScheduleSelector } from "@/components/repos/ScheduleSelector";
import { ScoreBadge } from "@/components/ui/ScoreBadge";
import { ScoreBreakdown } from "@/components/dashboard/ScoreBreakdown";
import { FindingsPanel } from "@/components/findings/FindingsPanel";
import { AnalysisTimeline } from "@/components/analysis/AnalysisTimeline";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TrendIndicator } from "@/components/ui/TrendIndicator";
import { EmptyState } from "@/components/ui/EmptyState";
import { ExportReportActions } from "@/components/exports/ExportReportActions";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ run?: string }>;
}

export default async function RepoDetailPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { run: runId } = await searchParams;

  let repo: Awaited<ReturnType<typeof getRepository>>;
  try {
    repo = await getRepository(id);
  } catch {
    notFound();
  }

  let [runs, latestAnalysis, scorecard, fullReport] = await Promise.all([
    getAnalysisRuns(id).catch(() => []),
    getLatestAnalysis(id).catch(() => null),
    getScorecard(id).catch(() => null),
    runId ? getFullReport(runId).catch(() => null) : Promise.resolve(null),
  ]);

  let reportData = fullReport;
  if (!reportData && latestAnalysis?.id) {
    try {
      reportData = await getFullReport(latestAnalysis.id);
    } catch {
      reportData = null;
    }
  }

  const findings = reportData?.findings ?? [];
  const scoreCard = reportData?.scoreCard ?? scorecard ?? latestAnalysis?.scoreCard;

  let role: string | null = null;
  if (repo.workspaceId) {
    try {
      const me = await getMyWorkspaceRole(repo.workspaceId);
      role = me.role;
    } catch {
      // ignore
    }
  }
  const canManageSchedule = role === "OWNER" || role === "ADMIN";
  const canTriggerAnalysis = role === "OWNER" || role === "ADMIN" || role === "MEMBER";
  const canExport = canTriggerAnalysis;

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard"
          className="text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          ← Dashboard
        </Link>
      </div>

      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            {repo.fullName}
          </h1>
          {repo.description && (
            <p className="mt-1 text-slate-600">{repo.description}</p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-500">
            <span>Branch: {repo.defaultBranch}</span>
            {repo.stars != null && (
              <span>★ {repo.stars.toLocaleString()}</span>
            )}
            <a
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-slate-700 hover:text-slate-900"
            >
              View on GitHub →
            </a>
          </div>
        </div>
        <div className="flex flex-col items-end gap-4 sm:flex-row sm:items-center">
          {reportData?.trend && (
            <TrendIndicator
              direction={reportData.trend.direction}
              value={
                reportData.trend.delta >= 0
                  ? `+${reportData.trend.delta}`
                  : `${reportData.trend.delta}`
              }
            />
          )}
          {canManageSchedule && (
            <ScheduleSelector
              repositoryId={id}
              currentSchedule={repo.scheduleType}
              nextRunAt={repo.nextRunAt}
            />
          )}
          {latestAnalysis && (
            <StatusBadge status={latestAnalysis.status} />
          )}
          {canTriggerAnalysis && (
            <TriggerAnalysisButton repositoryId={id} />
          )}
        </div>
      </div>

      {scoreCard && (
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Latest scorecard
            </h2>
            {canExport && (reportData?.id ?? latestAnalysis?.id) && (
              <ExportReportActions
                analysisRunId={(reportData?.id ?? latestAnalysis?.id)!}
              />
            )}
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-6 rounded-lg border border-slate-200 bg-white p-6">
              <div>
                <p className="text-xs font-medium uppercase text-slate-500">
                  Overall
                </p>
                <ScoreBadge score={scoreCard.overall} size="lg" showLabel />
              </div>
              {reportData?.scoreCard?.analyzedAt && (
                <p className="text-xs text-slate-500">
                  Analyzed{" "}
                  {new Date(reportData.scoreCard.analyzedAt).toLocaleString()}
                </p>
              )}
            </div>
            <ScoreBreakdown scoreCard={scoreCard} />
          </div>
        </section>
      )}

      {!scoreCard && (
        <EmptyState
          title="No analysis yet"
          description="Run an analysis to see health scores and findings."
          action={canTriggerAnalysis ? <TriggerAnalysisButton repositoryId={id} /> : undefined}
        />
      )}

      {findings.length > 0 && (
        <section>
          <h2 className="mb-4 text-sm font-semibold text-slate-900">Findings</h2>
          <FindingsPanel findings={findings} />
        </section>
      )}

      {findings.length > 0 && (
        <section className="grid gap-6 lg:grid-cols-2">
          <div>
            <h2 className="mb-4 text-sm font-semibold text-slate-900">
              README analysis
            </h2>
            <FindingsPanel
              findings={findings}
              title="README findings"
              categoryFilter="readme"
            />
          </div>
          <div>
            <h2 className="mb-4 text-sm font-semibold text-slate-900">
              Structure analysis
            </h2>
            <FindingsPanel
              findings={findings}
              title="Structure findings"
              categoryFilter="structure"
            />
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-4 text-sm font-semibold text-slate-900">
          Analysis history
        </h2>
        <AnalysisTimeline runs={runs} repositoryId={id} />
      </section>
    </div>
  );
}
