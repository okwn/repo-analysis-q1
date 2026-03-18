import { createAppAuth } from "@octokit/auth-app";
import { Octokit } from "@octokit/rest";
import { aggregateScores, createLogger } from "@repq1/shared";
import { prisma } from "../prisma";
import type {
  ReadmeAnalysisResult,
  StructureAnalysisResult,
} from "@repq1/shared";

const logger = createLogger("repq1-worker").withContext({ job: "repo.analyze" });

const ANALYZER_URL = process.env.ANALYZER_URL ?? "http://localhost:8000";
const ANALYZER_API_KEY = process.env.ANALYZER_API_KEY;

interface RepoAnalyzeJobData {
  repositoryId: string;
  analysisRunId: string;
  owner: string;
  repo: string;
  branch?: string;
}

function log(jobId: string, phase: string, msg: string, meta?: object): void {
  logger.info(msg, { jobId, phase }, meta);
}

export async function processRepoAnalyze(
  jobId: string,
  data: RepoAnalyzeJobData,
): Promise<{ status: string; analysisRunId: string }> {
  const { repositoryId, analysisRunId, owner, repo, branch } = data;

  const jobExecution = await prisma.jobExecution.create({
    data: {
      analysisRunId,
      jobName: "repo.analyze",
      jobId,
      status: "running",
    },
  });

  const run = await prisma.analysisRun.findUnique({
    where: { id: analysisRunId },
    include: { repository: { include: { installation: true } } },
  });

  if (!run) {
    throw new Error(`Analysis run ${analysisRunId} not found`);
  }

  const installationId = run.repository.installation.installationId;
  const appId = parseInt(process.env.GITHUB_APP_ID ?? "0", 10);
  const privateKey = (process.env.GITHUB_APP_PRIVATE_KEY ?? "").replace(
    /\\n/g,
    "\n",
  );
  if (!appId || !privateKey) {
    throw new Error("GITHUB_APP_ID and GITHUB_APP_PRIVATE_KEY required");
  }

  const auth = createAppAuth({ appId, privateKey });
  const { token } = await auth({
    type: "installation",
    installationId,
  });
  const octokit = new Octokit({ auth: token });

  const defaultBranch = run.repository.defaultBranch;
  const ref = branch ?? defaultBranch;

  try {
    await prisma.analysisRun.update({
      where: { id: analysisRunId },
      data: { status: "SYNCING" },
    });
    log(jobId, "syncing", "Fetching repository snapshot", { owner, repo });

    const [readmeRes, treeRes] = await Promise.all([
      octokit.repos.getReadme({ owner, repo }).catch(() => null),
      octokit.rest.git.getTree({
        owner,
        repo,
        tree_sha: ref,
        recursive: "1",
      }),
    ]);

    const readmeContent = readmeRes
      ? Buffer.from(readmeRes.data.content, "base64").toString("utf-8")
      : "";
    const fileTree = (treeRes.data.tree ?? [])
      .filter((n): n is { path: string } => !!n.path)
      .map((n) => n.path);

    await prisma.analysisRun.update({
      where: { id: analysisRunId },
      data: { status: "ANALYZING" },
    });
    log(jobId, "analyzing", "Calling analyzer endpoints");

    const metadata = {
      owner,
      name: repo,
      fullName: `${owner}/${repo}`,
      defaultBranch: ref,
    };

    let readmeResult: ReadmeAnalysisResult | null = null;
    let structureResult: StructureAnalysisResult | null = null;

    const analyzerHeaders: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (ANALYZER_API_KEY) {
      analyzerHeaders["X-Analyzer-Api-Key"] = ANALYZER_API_KEY;
    }

    if (readmeContent) {
      const readmeRes = await fetch(`${ANALYZER_URL}/analyze/readme`, {
        method: "POST",
        headers: analyzerHeaders,
        body: JSON.stringify({
          content: readmeContent,
          repositoryMetadata: metadata,
          fileList: fileTree,
        }),
      });
      if (readmeRes.ok) {
        readmeResult = (await readmeRes.json()) as ReadmeAnalysisResult;
      } else {
        log(jobId, "analyzing", "README analyzer failed", {
          status: readmeRes.status,
        });
      }
    }

    const structureRes = await fetch(`${ANALYZER_URL}/analyze/structure`, {
      method: "POST",
      headers: analyzerHeaders,
      body: JSON.stringify({
        fileTree,
        repositoryMetadata: metadata,
      }),
    });
    if (structureRes.ok) {
      structureResult =
        (await structureRes.json()) as StructureAnalysisResult;
    } else {
      log(jobId, "analyzing", "Structure analyzer failed", {
        status: structureRes.status,
      });
    }

    await prisma.analysisRun.update({
      where: { id: analysisRunId },
      data: { status: "SCORING" },
    });
    log(jobId, "scoring", "Aggregating scores");

    const aggregated = aggregateScores(readmeResult, structureResult);

    await prisma.scoreCard.create({
      data: {
        analysisRunId,
        overall: aggregated.overall,
        readme: aggregated.readme,
        structure: aggregated.structure,
        issuePrHealth: aggregated.issuePrHealth,
        technicalDebt: aggregated.technicalDebt,
        docsScore: aggregated.docsScore,
        maintainabilityScore: aggregated.maintainabilityScore,
        deliveryReadinessScore: aggregated.deliveryReadinessScore,
        collaborationScore: aggregated.collaborationScore,
        riskScore: aggregated.riskScore,
        analyzedAt: new Date(),
      },
    });

    const findings: Array<{
      analysisRunId: string;
      category: string;
      severity: "INFO" | "WARNING" | "CRITICAL";
      title: string;
      description: string;
      suggestion: string | null;
    }> = [];

    for (const f of readmeResult?.findings ?? []) {
      findings.push({
        analysisRunId,
        category: "readme",
        severity: (f.severity.toUpperCase() as "INFO" | "WARNING" | "CRITICAL") || "INFO",
        title: f.title,
        description: f.description,
        suggestion: f.recommendation ?? null,
      });
    }
    for (const f of structureResult?.findings ?? []) {
      findings.push({
        analysisRunId,
        category: "structure",
        severity: (f.severity.toUpperCase() as "INFO" | "WARNING" | "CRITICAL") || "INFO",
        title: f.title,
        description: f.description,
        suggestion: f.recommendation ?? null,
      });
    }

    if (findings.length > 0) {
      await prisma.finding.createMany({ data: findings });
    }

    await prisma.analysisRun.update({
      where: { id: analysisRunId },
      data: { status: "COMPLETED", completedAt: new Date(), error: null },
    });

    await prisma.jobExecution.update({
      where: { id: jobExecution.id },
      data: { status: "completed", completedAt: new Date() },
    });

    await prisma.repository.update({
      where: { id: repositoryId },
      data: { lastRunAt: new Date() },
    });

    log(jobId, "completed", "Analysis finished", {
      overall: aggregated.overall,
      findingsCount: findings.length,
    });

    return { status: "completed", analysisRunId };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    const errorStack = err instanceof Error ? err.stack : undefined;

    log(jobId, "failed", errorMessage, { stack: errorStack });

    await prisma.jobExecution.update({
      where: { id: jobExecution.id },
      data: {
        status: "failed",
        completedAt: new Date(),
        error: errorMessage,
        metadata: { stack: errorStack, phase: "analysis" },
      },
    });

    await prisma.analysisRun.update({
      where: { id: analysisRunId },
      data: {
        status: "FAILED",
        completedAt: new Date(),
        error: errorMessage,
      },
    });

    throw err;
  }
}
