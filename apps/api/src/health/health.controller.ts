import { Controller, Get } from "@nestjs/common";
import { SkipThrottle } from "@nestjs/throttler";
import { HealthService } from "./health.service";

@Controller("health")
@SkipThrottle()
export class HealthController {
  constructor(private readonly health: HealthService) {}

  /** Liveness: is the process running? */
  @Get()
  live() {
    return { status: "ok", service: "repq1-api" };
  }

  /** Readiness: can the API serve traffic? Checks DB, Redis, Analyzer. */
  @Get("ready")
  async ready() {
    const result = await this.health.checkReadiness();
    return {
      ...result,
      service: "repq1-api",
    };
  }

  /** Legacy: same as ready for backwards compatibility. */
  @Get("deps")
  async deps() {
    const result = await this.health.checkReadiness();
    return {
      status: result.status,
      services: result.services,
    };
  }
}
