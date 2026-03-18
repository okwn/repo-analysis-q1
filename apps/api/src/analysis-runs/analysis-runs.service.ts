import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import type {
  AnalysisRunResponseDto,
  ScoreCardDto,
  FindingResponseDto,
} from "./dto/analysis-run.dto";

@Injectable()
export class AnalysisRunsService {
  constructor(private readonly prisma: PrismaService) {}

  async findByRepositoryId(repositoryId: string): Promise<AnalysisRunResponseDto[]> {
    await this.ensureRepositoryExists(repositoryId);

    const runs = await this.prisma.analysisRun.findMany({
      where: { repositoryId },
      orderBy: { startedAt: "desc" },
      include: { scoreCard: true },
    });

    return runs.map(this.toRunDto);
  }

  async findById(id: string): Promise<AnalysisRunResponseDto> {
    const run = await this.prisma.analysisRun.findUnique({
      where: { id },
      include: { scoreCard: true, repository: true },
    });

    if (!run) {
      throw new NotFoundException(`Analysis run ${id} not found`);
    }

    return this.toRunDto(run);
  }

  async findFindingsByRunId(id: string): Promise<FindingResponseDto[]> {
    const run = await this.prisma.analysisRun.findUnique({
      where: { id },
      include: { findings: true },
    });

    if (!run) {
      throw new NotFoundException(`Analysis run ${id} not found`);
    }

    return run.findings.map(this.toFindingDto);
  }

  private async ensureRepositoryExists(repositoryId: string): Promise<void> {
    const repo = await this.prisma.repository.findUnique({
      where: { id: repositoryId },
    });
    if (!repo) {
      throw new NotFoundException(`Repository ${repositoryId} not found`);
    }
  }

  private toRunDto(run: {
    id: string;
    repositoryId: string;
    status: string;
    startedAt: Date;
    completedAt: Date | null;
    error: string | null;
    createdAt: Date;
    updatedAt: Date;
    scoreCard: {
      overall: number;
      readme: number;
      structure: number;
      issuePrHealth: number;
      technicalDebt: number;
      analyzedAt: Date;
    } | null;
  }): AnalysisRunResponseDto {
    return {
      id: run.id,
      repositoryId: run.repositoryId,
      status: run.status,
      startedAt: run.startedAt.toISOString(),
      completedAt: run.completedAt?.toISOString(),
      error: run.error ?? undefined,
      scoreCard: run.scoreCard ? this.toScoreCardDto(run.scoreCard) : undefined,
      createdAt: run.createdAt.toISOString(),
      updatedAt: run.updatedAt.toISOString(),
    };
  }

  private toScoreCardDto(sc: {
    overall: number;
    readme: number;
    structure: number;
    issuePrHealth: number;
    technicalDebt: number;
    docsScore?: number | null;
    maintainabilityScore?: number | null;
    deliveryReadinessScore?: number | null;
    collaborationScore?: number | null;
    riskScore?: number | null;
    analyzedAt: Date;
  }): ScoreCardDto {
    return {
      overall: sc.overall,
      readme: sc.readme,
      structure: sc.structure,
      issuePrHealth: sc.issuePrHealth,
      technicalDebt: sc.technicalDebt,
      docsScore: sc.docsScore ?? undefined,
      maintainabilityScore: sc.maintainabilityScore ?? undefined,
      deliveryReadinessScore: sc.deliveryReadinessScore ?? undefined,
      collaborationScore: sc.collaborationScore ?? undefined,
      riskScore: sc.riskScore ?? undefined,
      analyzedAt: sc.analyzedAt.toISOString(),
    };
  }

  async findLatestByRepositoryId(
    repositoryId: string,
  ): Promise<AnalysisRunResponseDto | null> {
    await this.ensureRepositoryExists(repositoryId);
    const run = await this.prisma.analysisRun.findFirst({
      where: { repositoryId },
      orderBy: { startedAt: "desc" },
      include: { scoreCard: true },
    });
    if (!run) return null;
    const completedRuns = await this.prisma.analysisRun.findMany({
      where: { repositoryId, status: "COMPLETED" },
      orderBy: { startedAt: "desc" },
      take: 2,
      include: { scoreCard: true },
    });
    const trend = this.computeTrend(completedRuns);
    return { ...this.toRunDto(run), trend };
  }

  async findLatestScorecardByRepositoryId(
    repositoryId: string,
  ): Promise<ScoreCardDto | null> {
    await this.ensureRepositoryExists(repositoryId);
    const run = await this.prisma.analysisRun.findFirst({
      where: { repositoryId, status: "COMPLETED" },
      orderBy: { startedAt: "desc" },
      include: { scoreCard: true },
    });
    return run?.scoreCard ? this.toScoreCardDto(run.scoreCard) : null;
  }

  async findFullReport(id: string) {
    const run = await this.prisma.analysisRun.findUnique({
      where: { id },
      include: {
        scoreCard: true,
        findings: true,
        repository: true,
      },
    });
    if (!run) {
      throw new NotFoundException(`Analysis run ${id} not found`);
    }
    const runs = await this.prisma.analysisRun.findMany({
      where: { repositoryId: run.repositoryId, status: "COMPLETED" },
      orderBy: { startedAt: "desc" },
      take: 2,
      include: { scoreCard: true },
    });
    const trend = this.computeTrend(runs);
    return {
      id: run.id,
      repositoryId: run.repositoryId,
      repository: run.repository
        ? {
            id: run.repository.id,
            fullName: run.repository.fullName,
            owner: run.repository.owner,
            name: run.repository.name,
          }
        : null,
      status: run.status,
      startedAt: run.startedAt.toISOString(),
      completedAt: run.completedAt?.toISOString(),
      error: run.error ?? undefined,
      scoreCard: run.scoreCard
        ? this.toScoreCardDto(run.scoreCard)
        : undefined,
      trend,
      findings: run.findings.map(this.toFindingDto),
      createdAt: run.createdAt.toISOString(),
      updatedAt: run.updatedAt.toISOString(),
    };
  }

  private computeTrend(
    runs: Array<{ scoreCard: { overall: number } | null }>,
  ): { direction: "up" | "down" | "neutral"; delta: number } | undefined {
    const latest = runs[0]?.scoreCard?.overall;
    const previous = runs[1]?.scoreCard?.overall;
    if (latest == null || previous == null) return undefined;
    const delta = latest - previous;
    const direction =
      delta > 0 ? "up" : delta < 0 ? "down" : "neutral";
    return { direction, delta };
  }

  private toFindingDto(f: {
    id: string;
    category: string;
    severity: string;
    title: string;
    description: string;
    suggestion: string | null;
    createdAt: Date;
  }): FindingResponseDto {
    return {
      id: f.id,
      category: f.category,
      severity: f.severity,
      title: f.title,
      description: f.description,
      suggestion: f.suggestion ?? undefined,
      createdAt: f.createdAt.toISOString(),
    };
  }
}
