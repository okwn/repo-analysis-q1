import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class InstallationService {
  constructor(private readonly prisma: PrismaService) {}

  async upsertFromWebhook(params: {
    installationId: number;
    accountLogin: string;
    accountType: string;
  }): Promise<string> {
    const slug = params.accountLogin.toLowerCase().replace(/[^a-z0-9-]/g, "-");

    const workspace = await this.prisma.workspace.upsert({
      where: { slug },
      update: { name: params.accountLogin },
      create: {
        name: params.accountLogin,
        slug,
      },
    });

    const installation = await this.prisma.githubInstallation.upsert({
      where: { installationId: params.installationId },
      update: {
        accountLogin: params.accountLogin,
        accountType: params.accountType,
      },
      create: {
        installationId: params.installationId,
        workspaceId: workspace.id,
        accountLogin: params.accountLogin,
        accountType: params.accountType,
      },
    });

    return installation.id;
  }

  async deleteByGhId(ghInstallationId: number): Promise<void> {
    await this.prisma.githubInstallation.deleteMany({
      where: { installationId: ghInstallationId },
    });
  }

  async removeRepositories(
    ghInstallationId: number,
    repos: Array<{ id: number; name: string; full_name: string }>,
  ): Promise<void> {
    const installation = await this.prisma.githubInstallation.findUnique({
      where: { installationId: ghInstallationId },
    });
    if (!installation) return;

    const fullNames = repos.map((r) => r.full_name);
    await this.prisma.repository.deleteMany({
      where: {
        installationId: installation.id,
        fullName: { in: fullNames },
      },
    });
  }

  async getInstallationIdByGhId(ghInstallationId: number): Promise<string | null> {
    const inst = await this.prisma.githubInstallation.findUnique({
      where: { installationId: ghInstallationId },
    });
    return inst?.id ?? null;
  }
}
