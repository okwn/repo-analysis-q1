import { Module } from "@nestjs/common";
import { AnalysisRunsController } from "./analysis-runs.controller";
import { AnalysisRunsService } from "./analysis-runs.service";
import { AuthModule } from "../auth/auth.module";

@Module({
  imports: [AuthModule],
  controllers: [AnalysisRunsController],
  providers: [AnalysisRunsService],
  exports: [AnalysisRunsService],
})
export class AnalysisRunsModule {}
