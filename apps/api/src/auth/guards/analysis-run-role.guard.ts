import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";
import { Request } from "express";
import { WorkspaceRole } from "@prisma/client";
import { Reflector } from "@nestjs/core";
import { PrismaService } from "../../prisma/prisma.service";
import { WorkspaceAccessService } from "../workspace-access.service";
import type { AuthUser } from "../auth.types";

export const REQUIRE_ANALYSIS_RUN_ROLE = "requireAnalysisRunRole";

@Injectable()
export class AnalysisRunRoleGuard implements CanActivate {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: WorkspaceAccessService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const minRole = this.reflector.get<WorkspaceRole | undefined>(
      REQUIRE_ANALYSIS_RUN_ROLE,
      context.getHandler(),
    );
    if (!minRole) return true;

    const req = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const user = req.user;
    if (!user) throw new ForbiddenException("Authentication required");

    const analysisRunId = req.params?.id ?? null;
    if (!analysisRunId) throw new ForbiddenException("Analysis run ID required");

    const run = await this.prisma.analysisRun.findUnique({
      where: { id: analysisRunId },
      include: { repository: { include: { installation: true } } },
    });
    if (!run?.repository?.installation) {
      throw new NotFoundException("Analysis run not found");
    }

    await this.access.requireRole(user.id, run.repository.installation.workspaceId, minRole);
    return true;
  }
}
