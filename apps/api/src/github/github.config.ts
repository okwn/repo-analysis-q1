import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class GithubConfigService {
  constructor(private readonly config: ConfigService) {}

  get appId(): number | undefined {
    return this.config.get<number>("GITHUB_APP_ID");
  }

  get privateKey(): string | undefined {
    const key = this.config.get<string>("GITHUB_APP_PRIVATE_KEY");
    if (!key) return undefined;
    return key.replace(/\\n/g, "\n");
  }

  get webhookSecret(): string | undefined {
    return this.config.get<string>("GITHUB_WEBHOOK_SECRET");
  }

  get clientId(): string | undefined {
    return this.config.get<string>("GITHUB_APP_CLIENT_ID");
  }

  get clientSecret(): string | undefined {
    return this.config.get<string>("GITHUB_APP_CLIENT_SECRET");
  }

  get isConfigured(): boolean {
    return !!(this.appId && this.privateKey);
  }

  get isWebhookConfigured(): boolean {
    return !!this.webhookSecret;
  }
}
