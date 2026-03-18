import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Request } from "express";
import { AuthService } from "../auth.service";
import type { AuthUser } from "../auth.types";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    const user = await this.auth.getUserFromRequest(req);
    if (!user) {
      throw new UnauthorizedException("Authentication required");
    }
    (req as Request & { user: AuthUser }).user = user;
    return true;
  }
}
