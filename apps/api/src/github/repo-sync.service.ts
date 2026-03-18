import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { GithubService } from "./github.service";
import { QueueService } from "../queue/queue.service";

export interface RepoMetadata {
  owner: string;
  name: string;
  fullName: string;
  defaultBranch: string;
  url: string;
  description: string | null;
  stars: number | null;
  externalId: string;
  hasReadme: boolean;
  languages: string[];
  openIssuesCount: number;
  openPrCount: number;
  latestRelease?: string;
}

@Injectable()
export class RepoSyncService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly github: GithubService,
    private readonly queue: QueueService
  ) {}

  /**
   * Sync a repository by installation ID and owner/repo. Creates repo if needed.
   */
  async syncByInstallation(params: {
    ghInstallationId: number;
    owner: string;
    repo: string;
    externalId?: string;
  }): Promise<string> {
    const installation = await this.prisma.githubInstallation.findUnique({
      where: { installationId: params.ghInstallationId },
    });
    if (!installation) {
      throw new Error(`Installation ${params.ghInstallationId} not found`);
    }

    const metadata = await this.fetchRepositoryMetadata(
      params.ghInstallationId,
      params.owner,
      params.repo
    );

    const repo = await this.prisma.repository.upsert({
      where: {
        installationId_fullName: {
          installationId: installation.id,
          fullName: metadata.fullName,
        },
      },
      update: {
        externalId: metadata.externalId,
        defaultBranch: metadata.defaultBranch,
        url: metadata.url,
        description: metadata.description,
        stars: metadata.stars,
        lastSyncedAt: new Date(),
      },
      create: {
        installationId: installation.id,
        externalId: metadata.externalId,
        owner: metadata.owner,
        name: metadata.name,
        fullName: metadata.fullName,
        defaultBranch: metadata.defaultBranch,
        url: metadata.url,
        description: metadata.description,
        stars: metadata.stars,
        lastSyncedAt: new Date(),
      },
    });

    const analysisRun = await this.prisma.analysisRun.create({
      data: { repositoryId: repo.id, status: "QUEUED" },
    });

    await this.queue.addRepoAnalyze({
      repositoryId: repo.id,
      analysisRunId: analysisRun.id,
      owner: metadata.owner,
      repo: metadata.name,
      branch: metadata.defaultBranch,
    });

    return repo.id;
  }

  /**
   * Sync a repository by DB ID.
   */
  async syncById(repositoryId: string): Promise<void> {
    const repo = await this.prisma.repository.findUnique({
      where: { id: repositoryId },
      include: { installation: true },
    });
    if (!repo) {
      throw new Error(`Repository ${repositoryId} not found`);
    }

    const metadata = await this.fetchRepositoryMetadata(
      repo.installation.installationId,
      repo.owner,
      repo.name
    );

    await this.prisma.repository.update({
      where: { id: repositoryId },
      data: {
        externalId: metadata.externalId,
        defaultBranch: metadata.defaultBranch,
        url: metadata.url,
        description: metadata.description,
        stars: metadata.stars,
        lastSyncedAt: new Date(),
      },
    });

    const analysisRun = await this.prisma.analysisRun.create({
      data: { repositoryId, status: "QUEUED" },
    });

    await this.queue.addRepoAnalyze({
      repositoryId,
      analysisRunId: analysisRun.id,
      owner: metadata.owner,
      repo: metadata.name,
      branch: metadata.defaultBranch,
    });
  }

  async fetchRepositoryMetadata(
    installationId: number,
    owner: string,
    repo: string
  ): Promise<RepoMetadata> {
    const octokit = await this.github.getInstallationOctokit(installationId);

    const [repoRes, readmeRes, languagesRes, , pullsRes, releasesRes] = await Promise.all([
      octokit.repos.get({ owner, repo }),
      octokit.repos.getReadme({ owner, repo }).catch(() => null),
      octokit.repos.listLanguages({ owner, repo }).catch(() => ({ data: {} })),
      octokit.issues
        .listForRepo({
          owner,
          repo,
          state: "open",
          per_page: 1,
        })
        .catch(() => ({ data: [], headers: {} })),
      octokit.pulls
        .list({
          owner,
          repo,
          state: "open",
          per_page: 1,
        })
        .catch(() => ({ data: [], headers: {} })),
      octokit.repos
        .listReleases({
          owner,
          repo,
          per_page: 1,
        })
        .catch(() => ({ data: [] })),
    ]);

    const repoData = repoRes.data;
    const pullsCount = (pullsRes as { data?: unknown[] }).data?.length ?? 0;
    const issuesCount = repoData.open_issues_count ?? 0;

    return {
      owner: repoData.owner?.login ?? owner,
      name: repoData.name,
      fullName: repoData.full_name ?? `${owner}/${repo}`,
      defaultBranch: repoData.default_branch ?? "main",
      url: repoData.html_url ?? `https://github.com/${owner}/${repo}`,
      description: repoData.description ?? null,
      stars: repoData.stargazers_count ?? null,
      externalId: String(repoData.node_id ?? repoData.id),
      hasReadme: !!readmeRes,
      languages: Object.keys((languagesRes as { data?: Record<string, number> }).data ?? {}),
      openIssuesCount: Math.max(0, issuesCount - pullsCount),
      openPrCount: pullsCount,
      latestRelease: (releasesRes as { data?: Array<{ tag_name?: string }> }).data?.[0]?.tag_name,
    };
  }
}
