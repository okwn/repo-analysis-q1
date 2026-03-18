import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";
import { Request } from "express";
import { PrismaService } from "../../prisma/prisma.service";
import { WorkspaceAccessService } from "../workspace-access.service";
import type { AuthUser } from "../auth.types";

@Injectable()
export class AnalysisRunAccessGuard implements CanActivate {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: WorkspaceAccessService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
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

    await this.access.requireMembership(user.id, run.repository.installation.workspaceId);
    return true;
  }
}
