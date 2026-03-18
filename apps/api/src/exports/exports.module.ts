import { Module } from "@nestjs/common";
import { ExportsController } from "./exports.controller";
import { ExportsService } from "./exports.service";
import { AnalysisRunsExportsController } from "../analysis-runs/analysis-runs-exports.controller";
import { ReportModule } from "../report/report.module";
import { PrismaModule } from "../prisma/prisma.module";
import { QueueModule } from "../queue/queue.module";
import { AuthModule } from "../auth/auth.module";

@Module({
  imports: [PrismaModule, QueueModule, ReportModule, AuthModule],
  controllers: [ExportsController, AnalysisRunsExportsController],
  providers: [ExportsService],
  exports: [ExportsService],
})
export class ExportsModule {}
