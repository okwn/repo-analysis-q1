import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Request } from "express";

@Injectable()
export class InternalApiKeyGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const authz = req.headers["authorization"];
    const keyHeader = req.headers["x-internal-api-key"];
    const expected = this.config.get<string>("INTERNAL_API_KEY");

    const provided =
      typeof authz === "string" && authz.startsWith("Bearer ")
        ? authz.slice(7)
        : typeof keyHeader === "string"
          ? keyHeader
          : Array.isArray(keyHeader)
            ? keyHeader[0]
            : null;

    if (expected) {
      if (!provided || provided !== expected) {
        throw new UnauthorizedException("Invalid or missing internal API key");
      }
      return true;
    }

    if (this.config.get("NODE_ENV") === "production") {
      throw new UnauthorizedException("INTERNAL_API_KEY required in production");
    }
    return true;
  }
}
