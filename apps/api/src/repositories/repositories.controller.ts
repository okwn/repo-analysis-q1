import { Controller, Get, Param, Patch, Post, Body, UseGuards } from "@nestjs/common";
import { RepositoriesService } from "./repositories.service";
import { AnalysisRunsService } from "../analysis-runs/analysis-runs.service";
import { AnalysisOrchestrationService } from "../analysis/analysis-orchestration.service";
import { SchedulerService } from "../scheduler/scheduler.service";
import type { RepositoryResponseDto } from "./dto/repository.dto";
import { UpdateScheduleDto } from "./dto/schedule.dto";
import type {
  AnalysisRunResponseDto,
  ScoreCardResponseDto,
} from "../analysis-runs/dto/analysis-run.dto";
import { ScheduleType } from "@prisma/client";
import { AuthGuard } from "../auth/guards/auth.guard";
import { RepositoryAccessGuard } from "../auth/guards/repository-access.guard";
import { RepositoryRoleGuard } from "../auth/guards/repository-role.guard";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { RequireRepoRole } from "../auth/decorators/require-repo-role.decorator";
import { WorkspaceAccessService } from "../auth/workspace-access.service";
import type { AuthUser } from "../auth/auth.types";
import { WorkspaceRole } from "@prisma/client";

@Controller("repositories")
@UseGuards(AuthGuard)
export class RepositoriesController {
  constructor(
    private readonly repositoriesService: RepositoriesService,
    private readonly analysisRunsService: AnalysisRunsService,
    private readonly orchestration: AnalysisOrchestrationService,
    private readonly scheduler: SchedulerService,
    private readonly access: WorkspaceAccessService,
  ) {}

  @Get()
  async findAll(@CurrentUser() user: AuthUser): Promise<RepositoryResponseDto[]> {
    const workspaceIds = await this.access.getWorkspaceIdsForUser(user.id);
    return this.repositoriesService.findAll(workspaceIds);
  }

  @Post(":id/analyze")
  @UseGuards(RepositoryAccessGuard, RepositoryRoleGuard)
  @RequireRepoRole(WorkspaceRole.MEMBER)
  async triggerAnalyze(@Param("id") id: string) {
    return this.orchestration.triggerAnalysis(id);
  }

  @Patch(":id/schedule")
  @UseGuards(RepositoryAccessGuard, RepositoryRoleGuard)
  @RequireRepoRole(WorkspaceRole.ADMIN)
  async updateSchedule(
    @Param("id") id: string,
    @Body() body: UpdateScheduleDto,
  ) {
    const scheduleType = body.scheduleType as ScheduleType;
    return this.scheduler.setSchedule(id, scheduleType);
  }

  @Get(":id/latest-analysis")
  @UseGuards(RepositoryAccessGuard)
  async getLatestAnalysis(@Param("id") id: string): Promise<AnalysisRunResponseDto | null> {
    return this.analysisRunsService.findLatestByRepositoryId(id);
  }

  @Get(":id/scorecard")
  @UseGuards(RepositoryAccessGuard)
  async getScorecard(@Param("id") id: string): Promise<ScoreCardResponseDto | null> {
    return this.analysisRunsService.findLatestScorecardByRepositoryId(id);
  }

  @Get(":id/analysis-runs")
  @UseGuards(RepositoryAccessGuard)
  async findAnalysisRuns(@Param("id") id: string): Promise<AnalysisRunResponseDto[]> {
    return this.analysisRunsService.findByRepositoryId(id);
  }

  @Get(":id")
  @UseGuards(RepositoryAccessGuard)
  async findOne(@Param("id") id: string): Promise<RepositoryResponseDto> {
    return this.repositoriesService.findById(id);
  }
}
