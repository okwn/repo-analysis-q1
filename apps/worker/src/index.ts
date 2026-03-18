import { Worker } from "bullmq";
import { JOB_NAMES } from "@repq1/shared";
import { createLogger } from "@repq1/shared";
import { processInstallationSync } from "./processors/installation-sync";
import { processRepoSync } from "./processors/repo-sync";
import { processRepoAnalyze } from "./processors/repo-analyze";
import { processReportGenerate } from "./processors/report-generate";
import type { ReportGenerateJobData } from "./types";

const logger = createLogger("repq1-worker");

const connection = {
  host: process.env.REDIS_HOST ?? "localhost",
  port: parseInt(process.env.REDIS_PORT ?? "6379", 10),
};

const processors = [
  new Worker(
    JOB_NAMES.INSTALLATION_SYNC,
    async (job) => {
      const { ghInstallationId } = job.data as { ghInstallationId: number };
      await processInstallationSync(ghInstallationId);
      return { status: "synced", ghInstallationId };
    },
    { connection }
  ),
  new Worker(
    JOB_NAMES.REPO_SYNC,
    async (job) => {
      const repoId = await processRepoSync(job.data as Parameters<typeof processRepoSync>[0]);
      return { status: "synced", repositoryId: repoId };
    },
    { connection }
  ),
  new Worker(
    JOB_NAMES.REPO_ANALYZE,
    async (job) => {
      const data = job.data as Parameters<typeof processRepoAnalyze>[1];
      return processRepoAnalyze(job.id ?? "unknown", data);
    },
    { connection }
  ),
  new Worker(
    JOB_NAMES.REPORT_GENERATE,
    async (job) => {
      const data = job.data as ReportGenerateJobData;
      return processReportGenerate(data);
    },
    { connection }
  ),
];

for (const worker of processors) {
  worker.on("completed", (job) => {
    logger.info("Job completed", { jobId: job?.id, jobName: worker.name });
  });
  worker.on("failed", (job, err) => {
    logger.error(
      "Job failed",
      { jobId: job?.id, jobName: worker.name },
      {
        error: err?.message,
        stack: err?.stack,
        data: job?.data,
      }
    );
  });
}

logger.info("Worker started", {
  jobs: [
    JOB_NAMES.INSTALLATION_SYNC,
    JOB_NAMES.REPO_SYNC,
    JOB_NAMES.REPO_ANALYZE,
    JOB_NAMES.REPORT_GENERATE,
  ],
});
