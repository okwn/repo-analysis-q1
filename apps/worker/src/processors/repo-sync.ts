import { createAppAuth } from "@octokit/auth-app";
import { Octokit } from "@octokit/rest";
import { Queue } from "bullmq";
import { JOB_NAMES } from "@repq1/shared";
import { prisma } from "../prisma";

function getQueue(name: string): Queue {
  const connection = {
    host: process.env.REDIS_HOST ?? "localhost",
    port: parseInt(process.env.REDIS_PORT ?? "6379", 10),
  };
  return new Queue(name, { connection });
}

interface RepoSyncJobData {
  repositoryId?: string;
  owner: string;
  repo: string;
  branch?: string;
  ghInstallationId?: number;
  externalId?: string;
}

export async function processRepoSync(data: RepoSyncJobData): Promise<string> {
  const appId = parseInt(process.env.GITHUB_APP_ID ?? "0", 10);
  const privateKey = (process.env.GITHUB_APP_PRIVATE_KEY ?? "").replace(/\\n/g, "\n");
  if (!appId || !privateKey) {
    throw new Error("GITHUB_APP_ID and GITHUB_APP_PRIVATE_KEY required");
  }

  const installationId = data.ghInstallationId;
  if (!installationId) {
    if (!data.repositoryId) throw new Error("repositoryId or ghInstallationId required");
    const repo = await prisma.repository.findUnique({
      where: { id: data.repositoryId },
      include: { installation: true },
    });
    if (!repo) throw new Error(`Repository ${data.repositoryId} not found`);
    return processRepoSync({
      ...data,
      ghInstallationId: repo.installation.installationId,
      externalId: repo.externalId,
    });
  }

  const installation = await prisma.githubInstallation.findUnique({
    where: { installationId },
  });
  if (!installation) throw new Error(`Installation ${installationId} not found`);

  const auth = createAppAuth({ appId, privateKey });
  const { token } = await auth({ type: "installation", installationId });
  const octokit = new Octokit({ auth: token });

  const [repoRes, readmeRes] = await Promise.all([
    octokit.repos.get({ owner: data.owner, repo: data.repo }),
    octokit.repos.getReadme({ owner: data.owner, repo: data.repo }).catch(() => null),
  ]);

  const repoData = repoRes.data;

  const repository = await prisma.repository.upsert({
    where: {
      installationId_fullName: {
        installationId: installation.id,
        fullName: repoData.full_name ?? `${data.owner}/${data.repo}`,
      },
    },
    update: {
      externalId: String(repoData.node_id ?? repoData.id),
      defaultBranch: repoData.default_branch ?? "main",
      url: repoData.html_url ?? `https://github.com/${data.owner}/${data.repo}`,
      description: repoData.description ?? null,
      stars: repoData.stargazers_count ?? null,
      lastSyncedAt: new Date(),
    },
    create: {
      installationId: installation.id,
      externalId: String(repoData.node_id ?? repoData.id),
      owner: repoData.owner?.login ?? data.owner,
      name: repoData.name,
      fullName: repoData.full_name ?? `${data.owner}/${data.repo}`,
      defaultBranch: repoData.default_branch ?? "main",
      url: repoData.html_url ?? `https://github.com/${data.owner}/${data.repo}`,
      description: repoData.description ?? null,
      stars: repoData.stargazers_count ?? null,
      lastSyncedAt: new Date(),
    },
  });

  const analysisRun = await prisma.analysisRun.create({
    data: {
      repositoryId: repository.id,
      status: "QUEUED",
    },
  });

  const queue = getQueue(JOB_NAMES.REPO_ANALYZE);
  await queue.add(
    JOB_NAMES.REPO_ANALYZE,
    {
      repositoryId: repository.id,
      analysisRunId: analysisRun.id,
      owner: data.owner,
      repo: data.repo,
      branch: data.branch ?? repoData.default_branch ?? "main",
    },
    { attempts: 3, backoff: { type: "exponential", delay: 2000 } }
  );

  return repository.id;
}
