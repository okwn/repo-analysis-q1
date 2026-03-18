import { Injectable, ForbiddenException, NotFoundException } from "@nestjs/common";
import { WorkspaceRole } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import type { AuthUser } from "./auth.types";

const ROLE_LEVEL: Record<WorkspaceRole, number> = {
  OWNER: 4,
  ADMIN: 3,
  MEMBER: 2,
  VIEWER: 1,
};

export interface WorkspaceMembership {
  workspaceId: string;
  role: WorkspaceRole;
}

@Injectable()
export class WorkspaceAccessService {
  constructor(private readonly prisma: PrismaService) {}

  async getMembership(userId: string, workspaceId: string): Promise<WorkspaceMembership | null> {
    const m = await this.prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: { workspaceId, userId },
      },
      select: { workspaceId: true, role: true },
    });
    return m;
  }

  async requireMembership(userId: string, workspaceId: string): Promise<WorkspaceMembership> {
    const m = await this.getMembership(userId, workspaceId);
    if (!m) {
      throw new ForbiddenException("You do not have access to this workspace");
    }
    return m;
  }

  async requireRole(
    userId: string,
    workspaceId: string,
    minRole: WorkspaceRole
  ): Promise<WorkspaceMembership> {
    const m = await this.requireMembership(userId, workspaceId);
    const userLevel = ROLE_LEVEL[m.role];
    const requiredLevel = ROLE_LEVEL[minRole];
    if (userLevel < requiredLevel) {
      throw new ForbiddenException(`This action requires ${minRole} or higher`);
    }
    return m;
  }

  async getWorkspaceIdsForUser(userId: string): Promise<string[]> {
    const memberships = await this.prisma.workspaceMember.findMany({
      where: { userId },
      select: { workspaceId: true },
    });
    return memberships.map((m) => m.workspaceId);
  }

  async getWorkspaceIdForRepository(repositoryId: string): Promise<string | null> {
    const repo = await this.prisma.repository.findUnique({
      where: { id: repositoryId },
      include: { installation: { select: { workspaceId: true } } },
    });
    return repo?.installation?.workspaceId ?? null;
  }

  async requireRepositoryAccess(
    user: AuthUser,
    repositoryId: string
  ): Promise<WorkspaceMembership> {
    const workspaceId = await this.getWorkspaceIdForRepository(repositoryId);
    if (!workspaceId) {
      throw new NotFoundException("Repository not found");
    }
    return this.requireMembership(user.id, workspaceId);
  }

  async requireRepositoryRole(
    user: AuthUser,
    repositoryId: string,
    minRole: WorkspaceRole
  ): Promise<WorkspaceMembership> {
    const workspaceId = await this.getWorkspaceIdForRepository(repositoryId);
    if (!workspaceId) {
      throw new NotFoundException("Repository not found");
    }
    return this.requireRole(user.id, workspaceId, minRole);
  }

  async requireRepositoryAccessByOwnerAndName(
    user: AuthUser,
    owner: string,
    name: string
  ): Promise<WorkspaceMembership> {
    const repo = await this.prisma.repository.findFirst({
      where: { owner, name },
      include: { installation: { select: { workspaceId: true } } },
    });
    if (!repo?.installation?.workspaceId) {
      throw new NotFoundException("Repository not found");
    }
    return this.requireMembership(user.id, repo.installation.workspaceId);
  }

  hasRoleOrAbove(role: WorkspaceRole, minRole: WorkspaceRole): boolean {
    return ROLE_LEVEL[role] >= ROLE_LEVEL[minRole];
  }
}
