import { Injectable } from "@nestjs/common";
import { createAppAuth } from "@octokit/auth-app";
import { Octokit } from "@octokit/rest";
import type { Octokit as OctokitType } from "@octokit/rest";
import { GithubConfigService } from "./github.config";

@Injectable()
export class GithubService {
  constructor(private readonly config: GithubConfigService) {}

  /**
   * Create a JWT for GitHub App authentication (no installation).
   */
  async createAppJwt(): Promise<string> {
    if (!this.config.isConfigured) {
      throw new Error("GitHub App is not configured (GITHUB_APP_ID, GITHUB_APP_PRIVATE_KEY)");
    }
    const auth = createAppAuth({
      appId: this.config.appId!,
      privateKey: this.config.privateKey!,
    });
    const { token } = await auth({ type: "app" });
    return token;
  }

  /**
   * Create an installation access token for a GitHub App installation.
   */
  async createInstallationToken(installationId: number): Promise<string> {
    if (!this.config.isConfigured) {
      throw new Error("GitHub App is not configured");
    }
    const auth = createAppAuth({
      appId: this.config.appId!,
      privateKey: this.config.privateKey!,
    });
    const { token } = await auth({
      type: "installation",
      installationId,
    });
    return token;
  }

  /**
   * Get an Octokit instance authenticated as an installation.
   */
  async getInstallationOctokit(installationId: number): Promise<OctokitType> {
    const token = await this.createInstallationToken(installationId);
    return new Octokit({ auth: token });
  }

  /**
   * Get an Octokit instance authenticated as the app (for installation-level APIs).
   */
  async getAppOctokit(): Promise<OctokitType> {
    const token = await this.createAppJwt();
    return new Octokit({ auth: token });
  }
}
