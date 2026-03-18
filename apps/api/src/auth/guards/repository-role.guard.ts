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

export const REQUIRE_REPO_ROLE = "requireRepoRole";

@Injectable()
export class RepositoryRoleGuard implements CanActivate {
  constructor(
    private readonly access: WorkspaceAccessService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const minRole = this.reflector.get<WorkspaceRole | undefined>(
      REQUIRE_REPO_ROLE,
      context.getHandler(),
    );
    if (!minRole) return true;

    const req = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const user = req.user;
    if (!user) throw new ForbiddenException("Authentication required");

    const repositoryId =
      req.params?.id ?? req.params?.repositoryId ?? null;
    if (!repositoryId) throw new ForbiddenException("Repository ID required");

    await this.access.requireRepositoryRole(user, repositoryId, minRole);
    return true;
  }
}
