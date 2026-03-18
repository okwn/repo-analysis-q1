import Link from "next/link";
import type { Repository } from "@/lib/api";
import { ScoreBadge } from "@/components/ui/ScoreBadge";
import { EmptyState } from "@/components/ui/EmptyState";

interface RepositoryTableProps {
  repositories: Repository[];
  scorecards?: Map<string, { overall: number } | null>;
}

export function RepositoryTable({
  repositories,
  scorecards = new Map(),
}: RepositoryTableProps) {
  if (repositories.length === 0) {
    return (
      <EmptyState
        title="No repositories"
        description="Connect a GitHub installation or run the seed to add repositories."
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200">
        <thead>
          <tr>
            <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
              Repository
            </th>
            <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
              Branch
            </th>
            <th className="px-6 py-4 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
              Health
            </th>
            <th className="px-6 py-4 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
              Stars
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white">
          {repositories.map((repo) => {
            const sc = scorecards.get(repo.id);
            return (
              <tr key={repo.id} className="hover:bg-slate-50/50">
                <td className="px-6 py-4">
                  <Link
                    href={`/repos/${repo.id}`}
                    className="font-medium text-slate-900 hover:text-slate-600"
                  >
                    {repo.fullName}
                  </Link>
                  {repo.description && (
                    <p className="mt-0.5 max-w-md truncate text-sm text-slate-500">
                      {repo.description}
                    </p>
                  )}
                </td>
                <td className="px-6 py-4 text-sm text-slate-600">
                  {repo.defaultBranch}
                </td>
                <td className="px-6 py-4">
                  {sc ? (
                    <ScoreBadge score={sc.overall} size="sm" />
                  ) : (
                    <span className="text-xs text-slate-400">—</span>
                  )}
                </td>
                <td className="px-6 py-4 text-right text-sm text-slate-500">
                  {repo.stars != null ? `★ ${repo.stars.toLocaleString()}` : "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
