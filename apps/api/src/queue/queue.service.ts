import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Queue } from "bullmq";
import { JOB_NAMES } from "@repq1/shared";

export interface InstallationSyncJobData {
  ghInstallationId: number;
}

export interface RepoSyncJobData {
  repositoryId?: string;
  owner: string;
  repo: string;
  branch?: string;
  /** When syncing from webhook, we may not have repositoryId yet */
  ghInstallationId?: number;
  externalId?: string;
}

export interface RepoAnalyzeJobData {
  repositoryId: string;
  analysisRunId: string;
  owner: string;
  repo: string;
  branch?: string;
}

export interface ReportGenerateJobData {
  analysisRunId: string;
  exportId: string;
  format: "json" | "markdown";
}

@Injectable()
export class QueueService {
  private readonly queues: Map<string, Queue> = new Map();

  constructor(private readonly config: ConfigService) {
    const connection = {
      host: this.config.get("REDIS_HOST", "localhost"),
      port: this.config.get<number>("REDIS_PORT", 6379),
    };

    for (const name of [
      JOB_NAMES.INSTALLATION_SYNC,
      JOB_NAMES.REPO_SYNC,
      JOB_NAMES.REPO_ANALYZE,
      JOB_NAMES.REPORT_GENERATE,
    ]) {
      this.queues.set(name, new Queue(name, { connection }));
    }
  }

  async addInstallationSync(data: InstallationSyncJobData) {
    const queue = this.queues.get(JOB_NAMES.INSTALLATION_SYNC);
    if (!queue) throw new Error("Queue not found");
    return queue.add(JOB_NAMES.INSTALLATION_SYNC, data, {
      attempts: 3,
      backoff: { type: "exponential", delay: 2000 },
    });
  }

  async addRepoSync(data: RepoSyncJobData) {
    const queue = this.queues.get(JOB_NAMES.REPO_SYNC);
    if (!queue) throw new Error("Queue not found");
    return queue.add(JOB_NAMES.REPO_SYNC, data, {
      attempts: 3,
      backoff: { type: "exponential", delay: 2000 },
    });
  }

  async addRepoAnalyze(data: RepoAnalyzeJobData) {
    const queue = this.queues.get(JOB_NAMES.REPO_ANALYZE);
    if (!queue) throw new Error("Queue not found");
    return queue.add(JOB_NAMES.REPO_ANALYZE, data, {
      attempts: 3,
      backoff: { type: "exponential", delay: 2000 },
    });
  }

  async addReportGenerate(data: ReportGenerateJobData) {
    const queue = this.queues.get(JOB_NAMES.REPORT_GENERATE);
    if (!queue) throw new Error("Queue not found");
    return queue.add(JOB_NAMES.REPORT_GENERATE, data, {
      attempts: 3,
      backoff: { type: "exponential", delay: 2000 },
    });
  }

  /** Expose a queue for health check ping. */
  getQueueForHealth(): Queue | undefined {
    return this.queues.get(JOB_NAMES.REPO_ANALYZE);
  }

  /** Enqueue repo sync when we have installation + repo info (e.g. from webhook). */
  async addRepoSyncByInstallation(data: {
    ghInstallationId: number;
    owner: string;
    repo: string;
    externalId?: string;
  }) {
    return this.addRepoSync({
      owner: data.owner,
      repo: data.repo,
      ghInstallationId: data.ghInstallationId,
      externalId: data.externalId,
    });
  }
}
