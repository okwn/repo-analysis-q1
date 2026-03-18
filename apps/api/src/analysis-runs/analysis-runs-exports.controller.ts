import { Controller, Get, Param, Post, Body, UseGuards } from "@nestjs/common";
import { ExportsService, type ExportFormat } from "../exports/exports.service";
import { AuthGuard } from "../auth/guards/auth.guard";
import { AnalysisRunAccessGuard } from "../auth/guards/analysis-run-access.guard";
import { AnalysisRunRoleGuard } from "../auth/guards/analysis-run-role.guard";
import { RequireAnalysisRunRole } from "../auth/decorators/require-analysis-run-role.decorator";
import { WorkspaceRole } from "@prisma/client";

@Controller("analysis-runs")
@UseGuards(AuthGuard)
export class AnalysisRunsExportsController {
  constructor(private readonly exports: ExportsService) {}

  @Post(":id/export")
  @UseGuards(AnalysisRunAccessGuard, AnalysisRunRoleGuard)
  @RequireAnalysisRunRole(WorkspaceRole.MEMBER)
  async createExport(
    @Param("id") analysisRunId: string,
    @Body() body: { format?: ExportFormat },
  ) {
    const format = (body?.format ?? "json") as ExportFormat;
    if (!["json", "markdown"].includes(format)) {
      throw new Error("Invalid format. Use json or markdown. PDF is planned.");
    }
    return this.exports.createExport(analysisRunId, format);
  }

  @Get(":id/exports")
  @UseGuards(AnalysisRunAccessGuard)
  async listExports(@Param("id") analysisRunId: string) {
    return this.exports.findExportsByAnalysisRunId(analysisRunId);
  }
}
