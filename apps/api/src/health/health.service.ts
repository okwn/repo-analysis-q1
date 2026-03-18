import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../prisma/prisma.service";
import { QueueService } from "../queue/queue.service";
import { AnalyzerService } from "../analyzer/analyzer.service";

export interface DependencyStatus {
  status: "ok" | "degraded" | "unreachable";
  latencyMs?: number;
  error?: string;
}

@Injectable()
export class HealthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly queue: QueueService,
    private readonly analyzer: AnalyzerService,
    private readonly config: ConfigService,
  ) {}

  async checkDatabase(): Promise<DependencyStatus> {
    const start = Date.now();
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: "ok", latencyMs: Date.now() - start };
    } catch (err) {
      return {
        status: "unreachable",
        latencyMs: Date.now() - start,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  async checkRedis(): Promise<DependencyStatus> {
    const start = Date.now();
    try {
      const queue = this.queue.getQueueForHealth();
      if (!queue) {
        return { status: "ok", latencyMs: 0 };
      }
      const client = await queue.client;
      await client.ping();
      return { status: "ok", latencyMs: Date.now() - start };
    } catch (err) {
      return {
        status: "unreachable",
        latencyMs: Date.now() - start,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  async checkAnalyzer(): Promise<DependencyStatus> {
    const start = Date.now();
    try {
      const ok = await this.analyzer.healthCheck();
      return {
        status: ok ? "ok" : "degraded",
        latencyMs: Date.now() - start,
      };
    } catch (err) {
      return {
        status: "unreachable",
        latencyMs: Date.now() - start,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  async checkReadiness(): Promise<{
    ready: boolean;
    status: "ok" | "degraded" | "unhealthy";
    services: {
      database: DependencyStatus;
      redis: DependencyStatus;
      analyzer: DependencyStatus;
    };
  }> {
    const [database, redis, analyzer] = await Promise.all([
      this.checkDatabase(),
      this.checkRedis(),
      this.checkAnalyzer(),
    ]);

    const criticalOk = database.status === "ok" && redis.status === "ok";
    const analyzerOk = analyzer.status === "ok";

    let status: "ok" | "degraded" | "unhealthy" = "ok";
    if (!criticalOk) status = "unhealthy";
    else if (!analyzerOk) status = "degraded";

    return {
      ready: criticalOk,
      status,
      services: { database, redis, analyzer },
    };
  }
}
