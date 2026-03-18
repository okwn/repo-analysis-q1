import {
  Controller,
  Get,
  Param,
  Post,
  Body,
  UseGuards,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { AnalysisStatus } from "@prisma/client";
import { WorkspaceRole } from "@prisma/client";
import { AnalyzerService } from "../analyzer/analyzer.service";
import { AnalysisOrchestrationService } from "./analysis-orchestration.service";
import { PrismaService } from "../prisma/prisma.service";
import { GithubService } from "../github/github.service";
import { aggregateScores } from "@repq1/shared";
import type {
  ScoreCard,
  ReadmeAnalysisResult,
  StructureAnalysisResult,
  Finding,
} from "@repq1/shared";
import { ReadmeAnalysisRequestDto } from "./dto/readme-analysis.dto";
import { AuthGuard } from "../auth/guards/auth.guard";
import { RepositoryAccessGuard } from "../auth/guards/repository-access.guard";
import { RepositoryRoleGuard } from "../auth/guards/repository-role.guard";
import { RepositoryOwnerRepoAccessGuard } from "../auth/guards/repository-owner-repo-access.guard";
import { RequireRepoRole } from "../auth/decorators/require-repo-role.decorator";

@Controller("analysis")
@UseGuards(AuthGuard)
export class AnalysisController {
  constructor(
    private readonly analyzer: AnalyzerService,
    private readonly orchestration: AnalysisOrchestrationService,
    private readonly prisma: PrismaService,
    private readonly github: GithubService,
  ) {}

  @Post("readme/:repositoryId")
  @UseGuards(RepositoryAccessGuard, RepositoryRoleGuard)
  @RequireRepoRole(WorkspaceRole.MEMBER)
  async analyzeReadme(
    @Param("repositoryId") repositoryId: string,
    @Body() body: ReadmeAnalysisRequestDto = {},
  ): Promise<ReadmeAnalysisResult> {
    let content: string | undefined = body?.content;

    if (content === undefined) {
      const repo = await this.prisma.repository.findUnique({
        where: { id: repositoryId },
        include: { installation: true },
      });
      if (!repo) {
        throw new NotFoundException(`Repository ${repositoryId} not found`);
      }
      const octokit = await this.github.getInstallationOctokit(
        repo.installation.installationId,
      );
      try {
        const res = await octokit.repos.getReadme({
          owner: repo.owner,
          repo: repo.name,
        });
        content = Buffer.from(res.data.content, "base64").toString("utf-8");
      } catch {
        throw new BadRequestException(
          "Could not fetch README from GitHub. Provide content in request body.",
        );
      }
    }

    return this.analyzer.analyzeReadme({
      content: content ?? "",
      repositoryMetadata: body?.repositoryMetadata,
      fileList: body?.fileList,
    });
  }

  @Post("trigger/:repositoryId")
  @UseGuards(RepositoryAccessGuard, RepositoryRoleGuard)
  @RequireRepoRole(WorkspaceRole.MEMBER)
  async triggerAnalysis(@Param("repositoryId") repositoryId: string) {
    return this.orchestration.triggerAnalysis(repositoryId);
  }

  @Post("structure/:repositoryId")
  @UseGuards(RepositoryAccessGuard, RepositoryRoleGuard)
  @RequireRepoRole(WorkspaceRole.MEMBER)
  async analyzeStructure(
    @Param("repositoryId") repositoryId: string,
  ): Promise<StructureAnalysisResult> {
    const repo = await this.prisma.repository.findUnique({
      where: { id: repositoryId },
      include: { installation: true },
    });
    if (!repo) {
      throw new NotFoundException(`Repository ${repositoryId} not found`);
    }

    const octokit = await this.github.getInstallationOctokit(
      repo.installation.installationId,
    );

    let fileTree: string[];
    try {
      const treeRes = await octokit.rest.git.getTree({
        owner: repo.owner,
        repo: repo.name,
        tree_sha: repo.defaultBranch,
        recursive: "1",
      });
      fileTree = (treeRes.data.tree ?? [])
        .filter((n) => n.path)
        .map((n) => n.path!);
    } catch {
      throw new BadRequestException(
        "Could not fetch repository tree from GitHub.",
      );
    }

    const result = await this.analyzer.analyzeStructure({
      fileTree,
      repositoryMetadata: {
        owner: repo.owner,
        name: repo.name,
        fullName: repo.fullName,
        defaultBranch: repo.defaultBranch,
      },
    });

    const run = await this.prisma.analysisRun.create({
      data: {
        repositoryId,
        status: AnalysisStatus.COMPLETED,
        completedAt: new Date(),
      },
    });

    const overall = Math.round(
      (result.structureScore +
        result.maintainabilityScore +
        result.organizationScore +
        result.testPresenceScore +
        result.configHygieneScore +
        result.technicalDebtScore) /
        6,
    );

    await this.prisma.scoreCard.create({
      data: {
        analysisRunId: run.id,
        overall,
        readme: 0,
        structure: result.structureScore,
        issuePrHealth: 0,
        technicalDebt: result.technicalDebtScore,
        analyzedAt: new Date(),
      },
    });

    await this.prisma.finding.createMany({
      data: result.findings.map((f) => ({
        analysisRunId: run.id,
        category: "structure",
        severity: f.severity.toUpperCase() as "INFO" | "WARNING" | "CRITICAL",
        title: f.title,
        description: f.description,
        suggestion: f.recommendation ?? null,
      })),
    });

    return result;
  }

  @Get("score/:owner/:repo")
  @UseGuards(RepositoryOwnerRepoAccessGuard)
  async getScore(
    @Param("owner") owner: string,
    @Param("repo") repo: string,
  ): Promise<ScoreCard> {
    const repoRecord = await this.prisma.repository.findFirst({
      where: { owner, name: repo },
      include: { installation: true },
    });
    if (!repoRecord) {
      throw new NotFoundException(`Repository ${owner}/${repo} not found`);
    }

    const octokit = await this.github.getInstallationOctokit(
      repoRecord.installation.installationId,
    );

    let readmeContent = "";
    let fileTree: string[] = [];

    try {
      const [readmeRes, treeRes] = await Promise.all([
        octokit.repos.getReadme({ owner, repo }).catch(() => null),
        octokit.rest.git.getTree({
          owner,
          repo,
          tree_sha: repoRecord.defaultBranch,
          recursive: "1",
        }),
      ]);
      readmeContent = readmeRes
        ? Buffer.from(readmeRes.data.content, "base64").toString("utf-8")
        : "";
      fileTree = (treeRes.data.tree ?? [])
        .filter((n): n is { path: string } => !!n.path)
        .map((n) => n.path);
    } catch {
      throw new BadRequestException("Could not fetch repository data from GitHub");
    }

    const metadata = {
      owner,
      name: repo,
      fullName: `${owner}/${repo}`,
      defaultBranch: repoRecord.defaultBranch,
    };

    let readmeResult: ReadmeAnalysisResult | null = null;
    let structureResult: StructureAnalysisResult | null = null;

    if (readmeContent) {
      readmeResult = await this.analyzer.analyzeReadme({
        content: readmeContent,
        repositoryMetadata: metadata,
        fileList: fileTree,
      });
    }

    structureResult = await this.analyzer.analyzeStructure({
      fileTree,
      repositoryMetadata: metadata,
    });

    const aggregated = aggregateScores(readmeResult, structureResult);

    const findings: Finding[] = [];
    for (const f of readmeResult?.findings ?? []) {
      findings.push({
        id: f.id,
        category: "readme",
        severity: f.severity,
        title: f.title,
        description: f.description,
        suggestion: f.recommendation,
      });
    }
    for (const f of structureResult?.findings ?? []) {
      findings.push({
        id: f.id,
        category: "structure",
        severity: f.severity,
        title: f.title,
        description: f.description,
        suggestion: f.recommendation,
      });
    }

    return {
      overall: aggregated.overall,
      readme: aggregated.readme,
      structure: aggregated.structure,
      issuePrHealth: aggregated.issuePrHealth,
      technicalDebt: aggregated.technicalDebt,
      analyzedAt: new Date().toISOString(),
      findings,
    };
  }
}
