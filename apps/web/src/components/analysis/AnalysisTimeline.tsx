import Link from "next/link";
import type { AnalysisRun } from "@/lib/api";
import { ScoreBadge } from "@/components/ui/ScoreBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface AnalysisTimelineProps {
  runs: AnalysisRun[];
  repositoryId: string;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 60 * 60 * 1000) return "Just now";
  if (diff < 24 * 60 * 60 * 1000) return `${Math.floor(diff / (60 * 60 * 1000))}h ago`;
  if (diff < 7 * 24 * 60 * 60 * 1000) return `${Math.floor(diff / (24 * 60 * 60 * 1000))}d ago`;
  return d.toLocaleDateString();
}

export function AnalysisTimeline({ runs, repositoryId }: AnalysisTimelineProps) {
  if (runs.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        No analysis runs yet.
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {runs.map((run) => (
        <Link
          key={run.id}
          href={`/repos/${repositoryId}?run=${run.id}`}
          className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 transition hover:border-slate-300 hover:bg-slate-50/50"
        >
          <div className="flex items-center gap-4">
            <StatusBadge status={run.status} />
            <span className="text-sm text-slate-500">
              {formatDate(run.startedAt)}
            </span>
          </div>
          {run.scoreCard && (
            <ScoreBadge score={run.scoreCard.overall} size="sm" />
          )}
        </Link>
      ))}
    </div>
  );
}
