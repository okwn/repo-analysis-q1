import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // 1. Create User
  const user = await prisma.user.upsert({
    where: { email: "admin@repq1.dev" },
    update: {},
    create: {
      email: "admin@repq1.dev",
      name: "Admin User",
      avatarUrl: null,
    },
  });

  // 2. Create Workspace
  const workspace = await prisma.workspace.upsert({
    where: { slug: "acme-corp" },
    update: {},
    create: {
      name: "Acme Corp",
      slug: "acme-corp",
    },
  });

  // 3. Create WorkspaceMember (OWNER)
  await prisma.workspaceMember.upsert({
    where: {
      workspaceId_userId: {
        workspaceId: workspace.id,
        userId: user.id,
      },
    },
    update: {},
    create: {
      workspaceId: workspace.id,
      userId: user.id,
      role: "OWNER",
    },
  });

  // 3b. Create second user (VIEWER) for role testing
  const viewerUser = await prisma.user.upsert({
    where: { email: "viewer@repq1.dev" },
    update: {},
    create: {
      email: "viewer@repq1.dev",
      name: "Viewer User",
      avatarUrl: null,
    },
  });
  await prisma.workspaceMember.upsert({
    where: {
      workspaceId_userId: {
        workspaceId: workspace.id,
        userId: viewerUser.id,
      },
    },
    update: {},
    create: {
      workspaceId: workspace.id,
      userId: viewerUser.id,
      role: "VIEWER",
    },
  });

  // 4. Create GithubInstallation
  const installation = await prisma.githubInstallation.upsert({
    where: { installationId: 12345 },
    update: {},
    create: {
      installationId: 12345,
      workspaceId: workspace.id,
      accountLogin: "acme-corp",
      accountType: "Organization",
    },
  });

  // 5. Create Repositories
  const repos = await Promise.all([
    prisma.repository.upsert({
      where: {
        installationId_fullName: {
          installationId: installation.id,
          fullName: "vercel/next.js",
        },
      },
      update: {},
      create: {
        installationId: installation.id,
        externalId: "MDEwOlJlcG9zaXRvcnkxMjM0",
        owner: "vercel",
        name: "next.js",
        fullName: "vercel/next.js",
        defaultBranch: "canary",
        url: "https://github.com/vercel/next.js",
        description: "The React Framework",
        stars: 120000,
      },
    }),
    prisma.repository.upsert({
      where: {
        installationId_fullName: {
          installationId: installation.id,
          fullName: "nestjs/nest",
        },
      },
      update: {},
      create: {
        installationId: installation.id,
        externalId: "MDEwOlJlcG9zaXRvcnk1Njc4",
        owner: "nestjs",
        name: "nest",
        fullName: "nestjs/nest",
        defaultBranch: "master",
        url: "https://github.com/nestjs/nest",
        description: "A progressive Node.js framework",
        stars: 62000,
      },
    }),
    prisma.repository.upsert({
      where: {
        installationId_fullName: {
          installationId: installation.id,
          fullName: "fastapi/fastapi",
        },
      },
      update: {},
      create: {
        installationId: installation.id,
        externalId: "MDEwOlJlcG9zaXRvcnk5MDEy",
        owner: "fastapi",
        name: "fastapi",
        fullName: "fastapi/fastapi",
        defaultBranch: "master",
        url: "https://github.com/fastapi/fastapi",
        description: "FastAPI framework",
        stars: 72000,
      },
    }),
  ]);

  // 6. Create Analysis Runs with ScoreCards and Findings
  // Remove existing runs for these repos to allow re-seeding
  await prisma.analysisRun.deleteMany({
    where: { repositoryId: { in: repos.map((r) => r.id) } },
  });

  const run1 = await prisma.analysisRun.create({
    data: {
      repositoryId: repos[0].id,
      status: "COMPLETED",
      completedAt: new Date(),
      scoreCard: {
        create: {
          overall: 85,
          readme: 90,
          structure: 88,
          issuePrHealth: 82,
          technicalDebt: 80,
          docsScore: 88,
          maintainabilityScore: 85,
          deliveryReadinessScore: 82,
          collaborationScore: 90,
          riskScore: 15,
          analyzedAt: new Date(),
        },
      },
      findings: {
        create: [
          {
            category: "readme",
            severity: "INFO",
            title: "README has table of contents",
            description: "Good documentation structure",
          },
          {
            category: "technical_debt",
            severity: "WARNING",
            title: "Outdated dependency detected",
            description: "Consider updating package X",
            suggestion: "Run npm update",
          },
        ],
      },
    },
  });

  const run2 = await prisma.analysisRun.create({
    data: {
      repositoryId: repos[1].id,
      status: "COMPLETED",
      completedAt: new Date(),
      scoreCard: {
        create: {
          overall: 78,
          readme: 75,
          structure: 85,
          issuePrHealth: 70,
          technicalDebt: 82,
          docsScore: 75,
          maintainabilityScore: 80,
          deliveryReadinessScore: 78,
          collaborationScore: 82,
          riskScore: 18,
          analyzedAt: new Date(),
        },
      },
      findings: {
        create: [
          {
            category: "structure",
            severity: "INFO",
            title: "Well-organized src directory",
            description: "Clear separation of concerns",
          },
        ],
      },
    },
  });

  console.log("Seed completed:");
  console.log("  - 2 users:", user.email, viewerUser.email);
  console.log("  - 1 workspace:", workspace.name);
  console.log("  - 1 installation:", installation.accountLogin);
  console.log("  - 3 repositories:", repos.map((r) => r.fullName).join(", "));
  console.log("  - 2 analysis runs:", run1.id, run2.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
