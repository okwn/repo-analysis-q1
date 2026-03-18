import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from "@nestjs/common";
import { Request } from "express";
import { WorkspaceRole } from "@prisma/client";
import { Reflector } from "@nestjs/core";
import { WorkspaceAccessService } from "../workspace-access.service";
import type { AuthUser } from "../auth.types";

export const REQUIRE_WORKSPACE_ROLE = "requireWorkspaceRole";

@Injectable()
export class WorkspaceRoleGuard implements CanActivate {
  constructor(
    private readonly access: WorkspaceAccessService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const minRole = this.reflector.get<WorkspaceRole | undefined>(
      REQUIRE_WORKSPACE_ROLE,
      context.getHandler(),
    );
    if (!minRole) return true;

    const req = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const user = req.user;
    if (!user) throw new ForbiddenException("Authentication required");

    const workspaceId = this.getWorkspaceId(context);
    if (!workspaceId) throw new ForbiddenException("Workspace ID required");

    await this.access.requireRole(user.id, workspaceId, minRole);
    return true;
  }

  private getWorkspaceId(context: ExecutionContext): string | null {
    const req = context.switchToHttp().getRequest();
    return req.params?.id ?? req.params?.workspaceId ?? null;
  }
}
