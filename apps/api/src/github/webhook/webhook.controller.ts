import {
  Controller,
  Post,
  Req,
  Headers,
  BadRequestException,
  RawBodyRequest,
} from "@nestjs/common";
import { Request } from "express";
import { WebhookService } from "./webhook.service";
import { WebhookDeliveryService } from "./webhook-delivery.service";
import { GithubConfigService } from "../github.config";
import { InstallationService } from "../installation.service";
import { QueueService } from "../../queue/queue.service";
import { createLogger } from "@repq1/shared";

const logger = createLogger("repq1-api").withContext({ component: "webhook" });

@Controller("github/webhooks")
export class WebhookController {
  constructor(
    private readonly webhook: WebhookService,
    private readonly delivery: WebhookDeliveryService,
    private readonly config: GithubConfigService,
    private readonly installation: InstallationService,
    private readonly queue: QueueService,
  ) {}

  @Post()
  async handleWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers("x-hub-signature-256") signature: string | undefined,
    @Headers("x-github-delivery") deliveryId: string | undefined,
    @Headers("x-github-event") event: string | undefined,
  ) {
    if (!this.config.isWebhookConfigured) {
      throw new BadRequestException("Webhook secret not configured");
    }

    const rawBody = req.rawBody ?? req.body;
    const payload = typeof rawBody === "string" ? rawBody : JSON.stringify(rawBody ?? {});

    if (!this.webhook.validateSignature(payload, signature)) {
      logger.warn("Invalid webhook signature");
      throw new BadRequestException("Invalid signature");
    }

    const id = deliveryId ?? `unknown-${Date.now()}`;
    const evt = event ?? "unknown";

    let body: object;
    try {
      body = typeof rawBody === "string" ? JSON.parse(rawBody) : (rawBody as object);
    } catch {
      throw new BadRequestException("Invalid JSON payload");
    }

    const action = (body as { action?: string }).action;
    const installationId = (body as { installation?: { id?: number } }).installation?.id;

    const isNew = await this.delivery.recordDelivery({
      deliveryId: id,
      event: evt,
      action,
      installationId,
      payload: this.minimalPayload(body),
    });

    if (!isNew) {
      logger.debug(`Duplicate delivery ${id}, skipping`);
      return { received: true };
    }

    await this.routeEvent(evt, action, body, installationId);

    logger.info("Webhook routed", { deliveryId: id, event: evt, action });

    return { received: true };
  }

  private async routeEvent(
    event: string,
    action: string | undefined,
    payload: object,
    installationId: number | undefined,
  ): Promise<void> {
    switch (event) {
      case "installation":
        await this.handleInstallation(action, payload, installationId);
        break;
      case "installation_repositories":
        await this.handleInstallationRepositories(action, payload, installationId);
        break;
      case "repository":
        await this.handleRepository(action, payload, installationId);
        break;
      default:
        break;
    }
  }

  private async handleInstallation(
    action: string | undefined,
    payload: object,
    installationId: number | undefined,
  ): Promise<void> {
    if (!installationId) return;

    const p = payload as {
      installation?: {
        id: number;
        account?: { login?: string; type?: string };
      };
    };
    const installation = p.installation;
    if (!installation) return;

    switch (action) {
      case "created":
      case "updated":
        await this.installation.upsertFromWebhook({
          installationId,
          accountLogin: installation.account?.login ?? "unknown",
          accountType: installation.account?.type ?? "Organization",
        });
        await this.queue.addInstallationSync({ ghInstallationId: installationId });
        break;
      case "deleted":
        await this.installation.deleteByGhId(installationId);
        break;
      default:
        break;
    }
  }

  private async handleInstallationRepositories(
    action: string | undefined,
    payload: object,
    installationId: number | undefined,
  ): Promise<void> {
    if (!installationId) return;

    const p = payload as {
      repositories_added?: Array<{ id: number; name: string; full_name: string }>;
      repositories_removed?: Array<{ id: number; name: string; full_name: string }>;
    };

    switch (action) {
      case "added":
        for (const repo of p.repositories_added ?? []) {
          await this.queue.addRepoSyncByInstallation({
            ghInstallationId: installationId,
            owner: repo.full_name.split("/")[0],
            repo: repo.name,
            externalId: String(repo.id),
          });
        }
        break;
      case "removed":
        await this.installation.removeRepositories(installationId, p.repositories_removed ?? []);
        break;
      default:
        break;
    }
  }

  private async handleRepository(
    action: string | undefined,
    payload: object,
    installationId: number | undefined,
  ): Promise<void> {
    if (!installationId) return;

    const p = payload as {
      repository?: {
        id: number;
        name: string;
        full_name: string;
        owner?: { login?: string };
      };
    };
    const repo = p.repository;
    if (!repo) return;

    if (action === "created" || action === "renamed" || action === "transferred") {
      await this.queue.addRepoSyncByInstallation({
        ghInstallationId: installationId,
        owner: repo.owner?.login ?? repo.full_name.split("/")[0],
        repo: repo.name,
        externalId: String(repo.id),
      });
    }
  }

  private minimalPayload(payload: object): object {
    const p = payload as Record<string, unknown>;
    return {
      installation: p.installation,
      action: p.action,
      repositories: p.repositories,
      repositories_added: p.repositories_added,
      repositories_removed: p.repositories_removed,
      repository: p.repository,
    };
  }
}
