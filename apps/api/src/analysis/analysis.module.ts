import { Module } from "@nestjs/common";
import { AnalysisController } from "./analysis.controller";
import { AnalysisOrchestrationService } from "./analysis-orchestration.service";
import { AnalyzerModule } from "../analyzer/analyzer.module";
import { QueueModule } from "../queue/queue.module";
import { GithubModule } from "../github/github.module";
import { AuthModule } from "../auth/auth.module";

@Module({
  imports: [AuthModule, AnalyzerModule, QueueModule, GithubModule],
  controllers: [AnalysisController],
  providers: [AnalysisOrchestrationService],
  exports: [AnalysisOrchestrationService],
})
export class AnalysisModule {}
