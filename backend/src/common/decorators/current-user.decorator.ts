import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

export type AuthenticatedRequest = Request & { userId?: number };

export function bearerToken(request: Request): string | null {
  const header = request.headers.authorization;
  const match = header?.match(/^Bearer\s+(\S+)$/i);
  return match ? match[1] : null;
}

/** The signed-in user's id, set by AuthGuard. */
export const UserId = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): number =>
    ctx.switchToHttp().getRequest<AuthenticatedRequest>().userId!,
);

/** The raw bearer token of the request. */
export const BearerToken = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): string | null =>
    bearerToken(ctx.switchToHttp().getRequest<Request>()),
);
