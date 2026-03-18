import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";

export interface CreateDeliveryInput {
  deliveryId: string;
  event: string;
  action?: string;
  installationId?: number;
  payload: object;
}

@Injectable()
export class WebhookDeliveryService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Store minimal delivery log. Returns true if new, false if duplicate (idempotency).
   */
  async recordDelivery(input: CreateDeliveryInput): Promise<boolean> {
    const existing = await this.prisma.webhookDelivery.findUnique({
      where: { deliveryId: input.deliveryId },
    });
    if (existing) return false;

    await this.prisma.webhookDelivery.create({
      data: {
        deliveryId: input.deliveryId,
        event: input.event,
        action: input.action,
        installationId: input.installationId,
        payload: input.payload as object,
      },
    });
    return true;
  }

  async markProcessed(deliveryId: string, error?: string): Promise<void> {
    await this.prisma.webhookDelivery.updateMany({
      where: { deliveryId },
      data: { processed: true, processedAt: new Date(), error: error ?? undefined },
    });
  }
}
