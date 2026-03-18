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
export class RepositoryAccessGuard implements CanActivate {
  constructor(private readonly access: WorkspaceAccessService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const user = req.user;
    if (!user) throw new ForbiddenException("Authentication required");

    const repositoryId =
      req.params?.id ?? req.params?.repositoryId ?? null;
    if (!repositoryId) throw new ForbiddenException("Repository ID required");

    await this.access.requireRepositoryAccess(user, repositoryId);
    return true;
  }
}
