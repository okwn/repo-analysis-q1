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

export async function processInstallationSync(ghInstallationId: number): Promise<void> {
  const installation = await prisma.githubInstallation.findUnique({
    where: { installationId: ghInstallationId },
  });
  if (!installation) {
    throw new Error(`Installation ${ghInstallationId} not found`);
  }

  const appId = parseInt(process.env.GITHUB_APP_ID ?? "0", 10);
  const privateKey = (process.env.GITHUB_APP_PRIVATE_KEY ?? "").replace(/\\n/g, "\n");
  if (!appId || !privateKey) {
    throw new Error("GITHUB_APP_ID and GITHUB_APP_PRIVATE_KEY required");
  }

  const auth = createAppAuth({ appId, privateKey });
  const { token } = await auth({ type: "installation", installationId: ghInstallationId });
  const octokit = new Octokit({ auth: token });

  const repos: Array<{ id: number; name: string; full_name: string; owner?: { login?: string } }> =
    [];
  let page = 1;
  while (true) {
    const res = await octokit.request("GET /installation/repositories", {
      per_page: 100,
      page,
    });
    const data = (res.data as { repositories?: typeof repos }).repositories ?? [];
    if (data.length === 0) break;
    repos.push(...data);
    if (data.length < 100) break;
    page++;
  }

  const queue = getQueue(JOB_NAMES.REPO_SYNC);
  for (const repo of repos) {
    await queue.add(JOB_NAMES.REPO_SYNC, {
      owner: repo.owner?.login ?? repo.full_name.split("/")[0],
      repo: repo.name,
      ghInstallationId,
      externalId: String(repo.id),
    });
  }
}
