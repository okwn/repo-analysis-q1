import { Module } from "@nestjs/common";
import { GithubController } from "./github.controller";
import { GithubConfigService } from "./github.config";
import { GithubService } from "./github.service";
import { InstallationService } from "./installation.service";
import { RepoSyncService } from "./repo-sync.service";
import { WebhookController } from "./webhook/webhook.controller";
import { WebhookService } from "./webhook/webhook.service";
import { WebhookDeliveryService } from "./webhook/webhook-delivery.service";
import { QueueModule } from "../queue/queue.module";

@Module({
  imports: [QueueModule],
  controllers: [GithubController, WebhookController],
  providers: [
    GithubConfigService,
    GithubService,
    InstallationService,
    RepoSyncService,
    WebhookService,
    WebhookDeliveryService,
  ],
  exports: [GithubService, InstallationService, RepoSyncService],
})
export class GithubModule {}
