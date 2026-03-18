import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { QueueService } from "../queue/queue.service";

@Injectable()
export class AnalysisOrchestrationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly queue: QueueService,
  ) {}

  async triggerAnalysis(repositoryId: string): Promise<{
    jobId: string;
    analysisRunId: string;
    status: string;
  }> {
    const repo = await this.prisma.repository.findUnique({
      where: { id: repositoryId },
    });
    if (!repo) {
      throw new NotFoundException(`Repository ${repositoryId} not found`);
    }

    const analysisRun = await this.prisma.analysisRun.create({
      data: { repositoryId, status: "QUEUED" },
    });

    const job = await this.queue.addRepoAnalyze({
      repositoryId,
      analysisRunId: analysisRun.id,
      owner: repo.owner,
      repo: repo.name,
      branch: repo.defaultBranch,
    });

    return {
      jobId: job.id!,
      analysisRunId: analysisRun.id,
      status: "queued",
    };
  }
}
