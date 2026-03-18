import { SetMetadata } from "@nestjs/common";
import { WorkspaceRole } from "@prisma/client";
import { REQUIRE_REPO_ROLE } from "../guards/repository-role.guard";

export const RequireRepoRole = (role: WorkspaceRole) =>
  SetMetadata(REQUIRE_REPO_ROLE, role);
