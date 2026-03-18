import { Test, TestingModule } from "@nestjs/testing";
import { RepositoriesService } from "./repositories.service";
import { PrismaService } from "../prisma/prisma.service";

describe("RepositoriesService", () => {
  let service: RepositoriesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RepositoriesService,
        {
          provide: PrismaService,
          useValue: {
            repository: {
              findMany: jest.fn().mockResolvedValue([]),
            },
          },
        },
      ],
    }).compile();

    service = module.get<RepositoriesService>(RepositoriesService);
  });

  it("returns empty when workspaceIds is empty array", async () => {
    const prisma = (service as unknown as { prisma: { repository: { findMany: jest.Mock } } })
      .prisma;
    prisma.repository.findMany.mockResolvedValue([]);

    const result = await service.findAll([]);
    expect(result).toEqual([]);
    expect(prisma.repository.findMany).toHaveBeenCalledWith({
      where: { installation: { workspaceId: { in: [] } } },
      orderBy: { updatedAt: "desc" },
      include: { installation: { include: { workspace: true } } },
    });
  });

  it("returns empty when workspaceIds is undefined", async () => {
    const prisma = (service as unknown as { prisma: { repository: { findMany: jest.Mock } } })
      .prisma;
    prisma.repository.findMany.mockResolvedValue([]);

    const result = await service.findAll(undefined);
    expect(result).toEqual([]);
    expect(prisma.repository.findMany).toHaveBeenCalledWith({
      where: { installation: { workspaceId: { in: [] } } },
      orderBy: { updatedAt: "desc" },
      include: { installation: { include: { workspace: true } } },
    });
  });

  it("filters by workspaceIds when provided", async () => {
    const prisma = (service as unknown as { prisma: { repository: { findMany: jest.Mock } } })
      .prisma;
    const mockRepos = [
      {
        id: "r1",
        owner: "a",
        name: "b",
        fullName: "a/b",
        defaultBranch: "main",
        url: "https://github.com/a/b",
        description: null,
        stars: null,
        lastSyncedAt: null,
        scheduleType: "MANUAL",
        nextRunAt: null,
        lastRunAt: null,
        createdAt: new Date(),
        installation: { workspaceId: "w1", workspace: {} },
      },
    ];
    prisma.repository.findMany.mockResolvedValue(mockRepos);

    const result = await service.findAll(["w1"]);
    expect(result.length).toBe(1);
    expect(prisma.repository.findMany).toHaveBeenCalledWith({
      where: { installation: { workspaceId: { in: ["w1"] } } },
      orderBy: { updatedAt: "desc" },
      include: { installation: { include: { workspace: true } } },
    });
  });
});
