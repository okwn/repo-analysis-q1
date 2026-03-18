import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  BadRequestException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { AuthGuard } from "./guards/auth.guard";
import { CurrentUser } from "./decorators/current-user.decorator";
import type { AuthUser } from "./auth.types";
import { AuthService } from "./auth.service";
import { PrismaService } from "../prisma/prisma.service";

@Controller("auth")
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  @Get("me")
  @UseGuards(AuthGuard)
  me(@CurrentUser() user: AuthUser) {
    return user;
  }

  /**
   * Dev-only: returns users for bootstrapping (allows role testing).
   * Enable with DEV_ALLOW_DEV_USER=true.
   */
  @Get("dev-user")
  async devUser() {
    if (this.config.get("DEV_ALLOW_DEV_USER") !== "true") {
      return null;
    }
    const users = await this.prisma.user.findMany({
      select: { id: true, email: true, name: true, avatarUrl: true },
      orderBy: { email: "asc" },
    });
    return users;
  }

  /**
   * Dev-only: issue JWT for given userId. Enable with DEV_ALLOW_DEV_USER=true.
   * Returns accessToken for Authorization: Bearer.
   */
  @Post("dev-login")
  async devLogin(@Body() body: { userId?: string }) {
    if (this.config.get("DEV_ALLOW_DEV_USER") !== "true") {
      throw new BadRequestException("Dev login not enabled");
    }
    const userId = body?.userId;
    if (!userId || typeof userId !== "string") {
      throw new BadRequestException("userId required");
    }
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, avatarUrl: true },
    });
    if (!user) {
      throw new BadRequestException("User not found");
    }
    const accessToken = this.auth.issueToken(user);
    return { accessToken, user };
  }
}
