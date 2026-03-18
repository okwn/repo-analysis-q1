import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { AuthUser } from "../auth.types";

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => {
    const req = ctx.switchToHttp().getRequest<{ user?: AuthUser }>();
    const user = req.user;
    if (!user) {
      throw new Error("CurrentUser used without AuthGuard");
    }
    return user;
  },
);
