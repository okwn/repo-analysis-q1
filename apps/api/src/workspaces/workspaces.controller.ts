import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { WorkspacesService } from "./workspaces.service";
import { AuthGuard } from "../auth/guards/auth.guard";
import { WorkspaceMemberGuard } from "../auth/guards/workspace-member.guard";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import type { AuthUser } from "../auth/auth.types";

@Controller("workspaces")
@UseGuards(AuthGuard)
export class WorkspacesController {
  constructor(private readonly workspaces: WorkspacesService) {}

  @Get()
  async list(@CurrentUser() user: AuthUser) {
    return this.workspaces.listWorkspaces(user.id);
  }

  @Get(":id/summary")
  @UseGuards(WorkspaceMemberGuard)
  async getSummary(@Param("id") id: string) {
    return this.workspaces.getWorkspaceSummary(id);
  }

  @Get(":id/members")
  @UseGuards(WorkspaceMemberGuard)
  async listMembers(@Param("id") id: string) {
    return this.workspaces.listMembers(id);
  }

  @Get(":id/me")
  @UseGuards(WorkspaceMemberGuard)
  async getMyMembership(
    @Param("id") id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const m = await this.workspaces.getMyMembership(user.id, id);
    return m ?? { role: null };
  }
}
