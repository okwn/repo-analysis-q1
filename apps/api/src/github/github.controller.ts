import { Controller, Get } from "@nestjs/common";
import { GithubConfigService } from "./github.config";

@Controller("github")
export class GithubController {
  constructor(private readonly config: GithubConfigService) {}

  @Get("status")
  status() {
    return {
      configured: this.config.isConfigured,
      webhookConfigured: this.config.isWebhookConfigured,
      message: this.config.isConfigured
        ? "GitHub App integration ready"
        : "Configure GITHUB_APP_ID and GITHUB_APP_PRIVATE_KEY",
    };
  }
}
