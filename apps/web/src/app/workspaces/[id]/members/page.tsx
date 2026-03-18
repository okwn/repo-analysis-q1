import Link from "next/link";
import { notFound } from "next/navigation";
import { getWorkspaceSummary, getWorkspaceMembers } from "@/lib/api";
import { RoleBadge } from "@/components/workspace/RoleBadge";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function WorkspaceMembersPage({ params }: PageProps) {
  const { id } = await params;

  let members: Awaited<ReturnType<typeof getWorkspaceMembers>>;
  let summary: Awaited<ReturnType<typeof getWorkspaceSummary>>;

  try {
    [summary, members] = await Promise.all([
      getWorkspaceSummary(id),
      getWorkspaceMembers(id),
    ]);
  } catch {
    notFound();
  }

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

      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          {summary.workspaceName}
        </h1>
        <p className="mt-1 text-sm text-slate-600">Workspace members</p>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                Member
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                Role
              </th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.id} className="border-b border-slate-100 last:border-0">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {m.user.avatarUrl ? (
                      <img
                        src={m.user.avatarUrl}
                        alt=""
                        className="h-8 w-8 rounded-full"
                      />
                    ) : (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-xs font-medium text-slate-600">
                        {(m.user.name ?? m.user.email).charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-slate-900">
                        {m.user.name ?? m.user.email}
                      </p>
                      <p className="text-xs text-slate-500">{m.user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <RoleBadge role={m.role} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
