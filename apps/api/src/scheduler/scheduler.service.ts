import { Injectable } from "@nestjs/common";
import { Cron } from "@nestjs/schedule";
import { PrismaService } from "../prisma/prisma.service";
import { QueueService } from "../queue/queue.service";
import { ScheduleType } from "@prisma/client";

@Injectable()
export class SchedulerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly queue: QueueService,
  ) {}

  /**
   * Run every minute: enqueue analysis for repositories due for scan.
   * Avoids duplicates by checking for active jobs (simplified: we rely on
   * nextRunAt being updated when we enqueue).
   */
  @Cron("*/1 * * * *")
  async processDueRepositories(): Promise<void> {
    const now = new Date();
    const due = await this.prisma.repository.findMany({
      where: {
        scheduleType: { not: ScheduleType.MANUAL },
        nextRunAt: { lte: now },
      },
      include: { installation: true },
    });

    for (const repo of due) {
      await this.enqueueAndScheduleNext(repo);
    }
  }

  private async enqueueAndScheduleNext(repo: {
    id: string;
    owner: string;
    name: string;
    defaultBranch: string;
    scheduleType: ScheduleType;
  }): Promise<void> {
    const run = await this.prisma.analysisRun.create({
      data: { repositoryId: repo.id, status: "QUEUED" },
    });

    await this.queue.addRepoAnalyze({
      repositoryId: repo.id,
      analysisRunId: run.id,
      owner: repo.owner,
      repo: repo.name,
      branch: repo.defaultBranch,
    });

    const nextRunAt = this.computeNextRun(repo);
    await this.prisma.repository.update({
      where: { id: repo.id },
      data: {
        lastRunAt: new Date(),
        nextRunAt: nextRunAt ?? null,
      },
    });
  }

  private computeNextRun(repo: { scheduleType: ScheduleType }): Date | null {
    const now = new Date();
    switch (repo.scheduleType) {
      case ScheduleType.DAILY:
        const daily = new Date(now);
        daily.setDate(daily.getDate() + 1);
        return daily;
      case ScheduleType.WEEKLY:
        const weekly = new Date(now);
        weekly.setDate(weekly.getDate() + 7);
        return weekly;
      default:
        return null;
    }
  }

  /**
   * Set schedule for a repository. Call when user configures schedule.
   */
  async setSchedule(
    repositoryId: string,
    scheduleType: ScheduleType,
  ): Promise<{ nextRunAt: Date | null }> {
    const repo = await this.prisma.repository.findUnique({
      where: { id: repositoryId },
    });
    if (!repo) throw new Error("Repository not found");

    let nextRunAt: Date | null = null;
    if (scheduleType !== ScheduleType.MANUAL) {
      nextRunAt = new Date();
      if (scheduleType === ScheduleType.WEEKLY) {
        nextRunAt.setDate(nextRunAt.getDate() + 7);
      } else {
        nextRunAt.setDate(nextRunAt.getDate() + 1);
      }
    }

    await this.prisma.repository.update({
      where: { id: repositoryId },
      data: { scheduleType, nextRunAt },
    });

    return { nextRunAt };
  }
}
