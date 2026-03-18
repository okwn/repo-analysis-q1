import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from "@nestjs/common";
import { Request } from "express";
import { WorkspaceAccessService } from "../workspace-access.service";
import type { AuthUser } from "../auth.types";

@Injectable()
export class WorkspaceMemberGuard implements CanActivate {
  constructor(private readonly access: WorkspaceAccessService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const user = req.user;
    if (!user) throw new ForbiddenException("Authentication required");

    const workspaceId = this.getWorkspaceId(context);
    if (!workspaceId) throw new ForbiddenException("Workspace ID required");

    await this.access.requireMembership(user.id, workspaceId);
    return true;
  }

  private getWorkspaceId(context: ExecutionContext): string | null {
    const req = context.switchToHttp().getRequest();
    return req.params?.id ?? req.params?.workspaceId ?? null;
  }
}
