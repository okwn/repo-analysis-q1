import { Module } from "@nestjs/common";
import { RepositoriesController } from "./repositories.controller";
import { RepositoriesService } from "./repositories.service";
import { AnalysisRunsModule } from "../analysis-runs/analysis-runs.module";
import { AnalysisModule } from "../analysis/analysis.module";
import { SchedulerModule } from "../scheduler/scheduler.module";
import { AuthModule } from "../auth/auth.module";

@Module({
  imports: [AnalysisRunsModule, AnalysisModule, SchedulerModule, AuthModule],
  controllers: [RepositoriesController],
  providers: [RepositoriesService],
  exports: [RepositoriesService],
})
export class RepositoriesModule {}
