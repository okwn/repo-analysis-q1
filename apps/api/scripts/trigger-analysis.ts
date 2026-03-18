/**
 * Trigger analysis for seeded repositories.
 * Run after db:seed. Requires Redis and worker to be running.
 *
 * Usage: pnpm exec ts-node apps/api/scripts/trigger-analysis.ts
 * Or: pnpm --filter @repq1/api exec ts-node scripts/trigger-analysis.ts
 */

import { PrismaClient } from "@prisma/client";
import { Queue } from "bullmq";
import { JOB_NAMES } from "@repq1/shared";

const prisma = new PrismaClient();

const connection = {
  host: process.env.REDIS_HOST ?? "localhost",
  port: parseInt(process.env.REDIS_PORT ?? "6379", 10),
};

async function main() {
  const repos = await prisma.repository.findMany({
    include: { installation: true },
  });

  if (repos.length === 0) {
    console.log("No repositories found. Run db:seed first.");
    process.exit(0);
  }

  const queue = new Queue(JOB_NAMES.REPO_ANALYZE, { connection });

  for (const repo of repos) {
    const analysisRun = await prisma.analysisRun.create({
      data: { repositoryId: repo.id, status: "QUEUED" },
    });

    await queue.add(
      JOB_NAMES.REPO_ANALYZE,
      {
        repositoryId: repo.id,
        analysisRunId: analysisRun.id,
        owner: repo.owner,
        repo: repo.name,
        branch: repo.defaultBranch,
      },
      { attempts: 3, backoff: { type: "exponential", delay: 2000 } }
    );

    console.log(`Queued analysis for ${repo.fullName} (run ${analysisRun.id})`);
  }

  console.log(`\nQueued ${repos.length} analysis jobs. Start the worker to process them.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
