import { Module } from "@nestjs/common";
import { ReportBuilderService } from "./report-builder.service";
import { ReportExportService } from "./report-export.service";

@Module({
  providers: [ReportBuilderService, ReportExportService],
  exports: [ReportBuilderService, ReportExportService],
})
export class ReportModule {}
