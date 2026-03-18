import { SetMetadata } from "@nestjs/common";
import { WorkspaceRole } from "@prisma/client";
import { REQUIRE_WORKSPACE_ROLE } from "../guards/workspace-role.guard";

export const RequireWorkspaceRole = (role: WorkspaceRole) =>
  SetMetadata(REQUIRE_WORKSPACE_ROLE, role);
