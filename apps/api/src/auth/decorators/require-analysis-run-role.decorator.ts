import { SetMetadata } from "@nestjs/common";
import { WorkspaceRole } from "@prisma/client";
import { REQUIRE_ANALYSIS_RUN_ROLE } from "../guards/analysis-run-role.guard";

export const RequireAnalysisRunRole = (role: WorkspaceRole) =>
  SetMetadata(REQUIRE_ANALYSIS_RUN_ROLE, role);
