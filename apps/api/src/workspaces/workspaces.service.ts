import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

const STALE_DAYS = 7;
const DECLINING_THRESHOLD = -5;

export interface WorkspaceSummary {
  workspaceId: string;
  workspaceName: string;
  repositoryCount: number;
  averageHealthScore: number | null;
  highRiskRepositories: Array<{
    id: string;
    fullName: string;
    overall: number;
    riskScore?: number;
    criticalFindings: number;
  }>;
  staleRepositories: Array<{
    id: string;
    fullName: string;
    lastAnalyzedAt: string | null;
  }>;
  decliningRepositories: Array<{
    id: string;
    fullName: string;
    latestOverall: number;
    previousOverall: number;
    delta: number;
  }>;
}

@Injectable()
export class WorkspacesService {
  constructor(private readonly prisma: PrismaService) {}

  async getWorkspaceSummary(workspaceId: string): Promise<WorkspaceSummary> {
    const workspace = await this.prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: {
        installations: {
          include: {
            repositories: {
              include: {
                analysisRuns: {
                  where: { status: "COMPLETED" },
                  orderBy: { startedAt: "desc" },
                  take: 2,
                  include: { scoreCard: true, findings: true },
                },
              },
            },
          },
        },
      },
    });

    if (!workspace) {
      throw new NotFoundException(`Workspace ${workspaceId} not found`);
    }

    const repos = workspace.installations.flatMap((i) => i.repositories);
    const now = new Date();
    const staleCutoff = new Date(now.getTime() - STALE_DAYS * 24 * 60 * 60 * 1000);

    const scores: number[] = [];
    const highRisk: WorkspaceSummary["highRiskRepositories"] = [];
    const stale: WorkspaceSummary["staleRepositories"] = [];
    const declining: WorkspaceSummary["decliningRepositories"] = [];

    for (const repo of repos) {
      const latestRun = repo.analysisRuns[0];
      const previousRun = repo.analysisRuns[1];
      const latestScore = latestRun?.scoreCard?.overall;
      const previousScore = previousRun?.scoreCard?.overall;

      if (latestScore != null) {
        scores.push(latestScore);
      }

      const riskScore = latestRun?.scoreCard?.riskScore ?? 0;
      const criticalCount =
        latestRun?.findings?.filter((f) => f.severity === "CRITICAL").length ?? 0;

      if (
        latestScore != null &&
        (riskScore >= 50 || criticalCount > 0 || latestScore < 50)
      ) {
        highRisk.push({
          id: repo.id,
          fullName: repo.fullName,
          overall: latestScore,
          riskScore: riskScore || undefined,
          criticalFindings: criticalCount,
        });
      }

      const lastAnalyzed = latestRun?.scoreCard?.analyzedAt
        ? new Date(latestRun.scoreCard.analyzedAt)
        : null;
      if (!lastAnalyzed || lastAnalyzed < staleCutoff) {
        stale.push({
          id: repo.id,
          fullName: repo.fullName,
          lastAnalyzedAt: lastAnalyzed?.toISOString() ?? null,
        });
      }

      if (
        latestScore != null &&
        previousScore != null &&
        latestScore - previousScore <= DECLINING_THRESHOLD
      ) {
        declining.push({
          id: repo.id,
          fullName: repo.fullName,
          latestOverall: latestScore,
          previousOverall: previousScore,
          delta: latestScore - previousScore,
        });
      }
    }

    highRisk.sort((a, b) => a.overall - b.overall);
    declining.sort((a, b) => a.delta - b.delta);

    const averageHealthScore =
      scores.length > 0
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
        : null;

    return {
      workspaceId: workspace.id,
      workspaceName: workspace.name,
      repositoryCount: repos.length,
      averageHealthScore,
      highRiskRepositories: highRisk.slice(0, 10),
      staleRepositories: stale.slice(0, 10),
      decliningRepositories: declining.slice(0, 10),
    };
  }

  async listWorkspaces(userId?: string): Promise<Array<{ id: string; name: string; slug: string }>> {
    const where = userId
      ? { members: { some: { userId } } }
      : {};
    const workspaces = await this.prisma.workspace.findMany({
      where,
      select: { id: true, name: true, slug: true },
    });
    return workspaces;
  }

  async getMyMembership(userId: string, workspaceId: string): Promise<{ role: string } | null> {
    const m = await this.prisma.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
      select: { role: true },
    });
    return m;
  }

  async listMembers(workspaceId: string): Promise<Array<{
    id: string;
    userId: string;
    role: string;
    user: { id: string; email: string; name: string | null; avatarUrl: string | null };
  }>> {
    const members = await this.prisma.workspaceMember.findMany({
      where: { workspaceId },
      include: { user: { select: { id: true, email: true, name: true, avatarUrl: true } } },
    });
    return members.map((m) => ({
      id: m.id,
      userId: m.userId,
      role: m.role,
      user: m.user,
    }));
  }
}
