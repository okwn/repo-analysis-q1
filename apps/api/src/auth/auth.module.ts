import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { WorkspaceAccessService } from "./workspace-access.service";
import { AuthGuard } from "./guards/auth.guard";
import { OptionalAuthGuard } from "./guards/optional-auth.guard";
import { WorkspaceMemberGuard } from "./guards/workspace-member.guard";
import { WorkspaceRoleGuard } from "./guards/workspace-role.guard";
import { RepositoryAccessGuard } from "./guards/repository-access.guard";
import { RepositoryRoleGuard } from "./guards/repository-role.guard";
import { AnalysisRunAccessGuard } from "./guards/analysis-run-access.guard";
import { AnalysisRunRoleGuard } from "./guards/analysis-run-role.guard";
import { ExportAccessGuard } from "./guards/export-access.guard";
import { InternalApiKeyGuard } from "./guards/internal-api-key.guard";
import { RepositoryOwnerRepoAccessGuard } from "./guards/repository-owner-repo-access.guard";
import { PrismaModule } from "../prisma/prisma.module";
import { ConfigModule } from "../config";

@Module({
  imports: [
    PrismaModule,
    ConfigModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        secret: config.get("JWT_SECRET") ?? "dev-secret-change-in-production",
        signOptions: {
          expiresIn: config.get("JWT_EXPIRES_IN") ?? "7d",
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    WorkspaceAccessService,
    AuthGuard,
    OptionalAuthGuard,
    WorkspaceMemberGuard,
    WorkspaceRoleGuard,
    RepositoryAccessGuard,
    RepositoryRoleGuard,
    AnalysisRunAccessGuard,
    AnalysisRunRoleGuard,
    ExportAccessGuard,
    InternalApiKeyGuard,
  ],
  exports: [
    AuthService,
    WorkspaceAccessService,
    AuthGuard,
    OptionalAuthGuard,
    WorkspaceMemberGuard,
    WorkspaceRoleGuard,
    RepositoryAccessGuard,
    RepositoryRoleGuard,
    AnalysisRunAccessGuard,
    AnalysisRunRoleGuard,
    ExportAccessGuard,
    InternalApiKeyGuard,
    RepositoryOwnerRepoAccessGuard,
  ],
})
export class AuthModule {}
