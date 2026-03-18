import { Module, NestModule, MiddlewareConsumer } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { ConfigModule } from "./config";
import { ThrottlerModule, ThrottlerGuard } from "@nestjs/throttler";
import { RequestIdMiddleware } from "./common/middleware/request-id.middleware";
import { PrismaModule } from "./prisma/prisma.module";
import { HealthModule } from "./health/health.module";
import { RepositoriesModule } from "./repositories/repositories.module";
import { AnalysisRunsModule } from "./analysis-runs/analysis-runs.module";
import { AnalysisModule } from "./analysis/analysis.module";
import { GithubModule } from "./github/github.module";
import { AnalyzerModule } from "./analyzer/analyzer.module";
import { QueueModule } from "./queue/queue.module";
import { SchedulerModule } from "./scheduler/scheduler.module";
import { WorkspacesModule } from "./workspaces/workspaces.module";
import { ExportsModule } from "./exports/exports.module";
import { AuthModule } from "./auth/auth.module";

@Module({
  imports: [
    ConfigModule,
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    PrismaModule,
    HealthModule,
    RepositoriesModule,
    AnalysisRunsModule,
    AnalysisModule,
    GithubModule,
    AnalyzerModule,
    QueueModule,
    SchedulerModule,
    WorkspacesModule,
    ExportsModule,
    AuthModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes("*");
  }
}
