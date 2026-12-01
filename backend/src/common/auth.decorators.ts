import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';

export const IS_PUBLIC = 'isPublic';

/** Marks a route that needs no login (register, login). */
export const Public = () => SetMetadata(IS_PUBLIC, true);

/** The signed-in user's id, set by AuthGuard. */
export const UserId = createParamDecorator((_: unknown, ctx: ExecutionContext): number => ctx.switchToHttp().getRequest().userId);

/** The raw bearer token of the request. */
export const BearerToken = createParamDecorator((_: unknown, ctx: ExecutionContext): string | null => bearerToken(ctx.switchToHttp().getRequest()));

export function bearerToken(request: { headers: Record<string, string | string[] | undefined> }): string | null {
  const header = request.headers['authorization'];
  const match = typeof header === 'string' ? header.match(/^Bearer\s+(\S+)$/i) : null;
  return match ? match[1] : null;
}
