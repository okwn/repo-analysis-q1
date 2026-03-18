import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import type { RepositoryResponseDto } from "./dto/repository.dto";

@Injectable()
export class RepositoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(workspaceIds?: string[]): Promise<RepositoryResponseDto[]> {
    const ids = workspaceIds ?? [];
    const where = {
      installation: { workspaceId: { in: ids } },
    };
    const repos = await this.prisma.repository.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      include: { installation: { include: { workspace: true } } },
    });
    return repos.map(this.toResponseDto);
  }

  async findById(id: string): Promise<RepositoryResponseDto> {
    const repo = await this.prisma.repository.findUnique({
      where: { id },
      include: { installation: true },
    });
    if (!repo) {
      throw new NotFoundException(`Repository ${id} not found`);
    }
    return this.toResponseDto(repo);
  }

  private toResponseDto(repo: {
    id: string;
    owner: string;
    name: string;
    fullName: string;
    defaultBranch: string;
    url: string;
    description: string | null;
    stars: number | null;
    lastSyncedAt: Date | null;
    scheduleType: string;
    nextRunAt: Date | null;
    lastRunAt: Date | null;
    createdAt: Date;
    installation?: { workspaceId: string };
  }): RepositoryResponseDto {
    return {
      id: repo.id,
      workspaceId: repo.installation?.workspaceId,
      owner: repo.owner,
      name: repo.name,
      fullName: repo.fullName,
      defaultBranch: repo.defaultBranch,
      url: repo.url,
      description: repo.description ?? undefined,
      stars: repo.stars ?? undefined,
      lastSyncedAt: repo.lastSyncedAt?.toISOString(),
      scheduleType: repo.scheduleType,
      nextRunAt: repo.nextRunAt?.toISOString(),
      lastRunAt: repo.lastRunAt?.toISOString(),
      createdAt: repo.createdAt.toISOString(),
    };
  }
}
