import { createHmac, timingSafeEqual } from "crypto";
import { Injectable } from "@nestjs/common";
import { GithubConfigService } from "../github.config";

@Injectable()
export class WebhookService {
  constructor(private readonly config: GithubConfigService) {}

  /**
   * Validate webhook signature using HMAC-SHA256.
   * Returns true if valid, false otherwise.
   */
  validateSignature(payload: string | Buffer, signature: string | undefined): boolean {
    const secret = this.config.webhookSecret;
    if (!secret || !signature) return false;

    const expected = "sha256=" + createHmac("sha256", secret).update(payload).digest("hex");
    if (signature.length !== expected.length) return false;

    try {
      return timingSafeEqual(Buffer.from(signature, "utf8"), Buffer.from(expected, "utf8"));
    } catch {
      return false;
    }
  }

  /**
   * Extract delivery ID from headers for idempotency.
   */
  getDeliveryId(headers: Record<string, string | string[] | undefined>): string | undefined {
    const id = headers["x-github-delivery"];
    return Array.isArray(id) ? id[0] : id;
  }

  /**
   * Extract event type from headers.
   */
  getEvent(headers: Record<string, string | string[] | undefined>): string | undefined {
    const event = headers["x-github-event"];
    return Array.isArray(event) ? event[0] : event;
  }

  /**
   * Extract signature for validation.
   */
  getSignature(headers: Record<string, string | string[] | undefined>): string | undefined {
    const sig = headers["x-hub-signature-256"];
    return Array.isArray(sig) ? sig[0] : sig;
  }
}
