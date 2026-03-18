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
export class ExportAccessGuard implements CanActivate {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: WorkspaceAccessService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const user = req.user;
    if (!user) throw new ForbiddenException("Authentication required");

    const exportId = req.params?.id ?? null;
    if (!exportId) throw new ForbiddenException("Export ID required");

    const exp = await this.prisma.reportExport.findUnique({
      where: { id: exportId },
      include: {
        analysisRun: {
          include: { repository: { include: { installation: true } } },
        },
      },
    });
    if (!exp?.analysisRun?.repository?.installation) {
      throw new NotFoundException("Export not found");
    }

    await this.access.requireMembership(
      user.id,
      exp.analysisRun.repository.installation.workspaceId
    );
    return true;
  }
}
