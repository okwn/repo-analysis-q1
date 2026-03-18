import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { PrismaService } from "../prisma/prisma.service";
import type { AuthUser } from "./auth.types";

const DEV_USER_HEADER = "x-user-id";
const BEARER_PREFIX = "Bearer ";

/**
 * Resolves current user from request.
 * Production: JWT from Authorization: Bearer <token> (when JWT_SECRET set).
 * Dev fallback: X-User-Id header or DEV_USER_ID env (when DEV_ALLOW_DEV_USER=true).
 */
@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly jwt: JwtService,
  ) {}

  async getUserFromRequest(req: {
    headers?: Record<string, string | string[] | undefined>;
  }): Promise<AuthUser | null> {
    const userId = await this.resolveUserId(req);
    if (!userId) return null;

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, avatarUrl: true },
    });

    if (!user) return null;

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl,
    };
  }

  async requireUser(req: {
    headers?: Record<string, string | string[] | undefined>;
  }): Promise<AuthUser> {
    const user = await this.getUserFromRequest(req);
    if (!user) {
      throw new UnauthorizedException("Authentication required");
    }
    return user;
  }

  private async resolveUserId(req: {
    headers?: Record<string, string | string[] | undefined>;
  }): Promise<string | null> {
    const h = req.headers ?? {};

    // 1. Try JWT from Authorization header (production)
    const authz = h["authorization"] ?? h["Authorization"];
    const authzStr = Array.isArray(authz) ? authz[0] : authz;
    if (authzStr && typeof authzStr === "string" && authzStr.startsWith(BEARER_PREFIX)) {
      const token = authzStr.slice(BEARER_PREFIX.length);
      const secret = this.config.get<string>("JWT_SECRET");
      if (secret) {
        try {
          const payload = this.jwt.verify<{ sub: string }>(token);
          if (payload?.sub) return payload.sub;
        } catch {
          return null;
        }
      }
    }

    // 2. Dev fallback: X-User-Id (only when DEV_ALLOW_DEV_USER)
    if (this.config.get("DEV_ALLOW_DEV_USER") === "true") {
      const raw = h[DEV_USER_HEADER] ?? h["X-User-Id"];
      if (raw) {
        const v = Array.isArray(raw) ? raw[0] : raw;
        if (v) return v;
      }
      return this.config.get<string>("DEV_USER_ID") ?? null;
    }

    return null;
  }

  /** Issue JWT for user (dev login or future OAuth callback). */
  issueToken(user: AuthUser): string {
    return this.jwt.sign(
      { sub: user.id, email: user.email },
      { expiresIn: this.config.get("JWT_EXPIRES_IN") ?? "7d" },
    );
  }
}
