import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { AnalysisRunsService } from "./analysis-runs.service";
import type {
  AnalysisRunResponseDto,
  FindingResponseDto,
} from "./dto/analysis-run.dto";
import { AuthGuard } from "../auth/guards/auth.guard";
import { AnalysisRunAccessGuard } from "../auth/guards/analysis-run-access.guard";

@Controller("analysis-runs")
@UseGuards(AuthGuard)
export class AnalysisRunsController {
  constructor(private readonly analysisRunsService: AnalysisRunsService) {}

  @Get(":id")
  @UseGuards(AnalysisRunAccessGuard)
  async findOne(@Param("id") id: string): Promise<AnalysisRunResponseDto> {
    return this.analysisRunsService.findById(id);
  }

  @Get(":id/full-report")
  @UseGuards(AnalysisRunAccessGuard)
  async getFullReport(@Param("id") id: string) {
    return this.analysisRunsService.findFullReport(id);
  }

  @Get(":id/findings")
  @UseGuards(AnalysisRunAccessGuard)
  async findFindings(@Param("id") id: string): Promise<FindingResponseDto[]> {
    return this.analysisRunsService.findFindingsByRunId(id);
  }
}
