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
export class RepositoryOwnerRepoAccessGuard implements CanActivate {
  constructor(private readonly access: WorkspaceAccessService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const user = req.user;
    if (!user) throw new ForbiddenException("Authentication required");

    const owner = req.params?.owner ?? null;
    const name = req.params?.repo ?? null;
    if (!owner || !name) throw new ForbiddenException("Owner and repo required");

    await this.access.requireRepositoryAccessByOwnerAndName(user, owner, name);
    return true;
  }
}
