import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  AuthenticatedRequest,
  bearerToken,
} from '@common/decorators/current-user.decorator';
import { IS_PUBLIC_KEY } from '@common/decorators/public.decorator';
import { AuthTokenService } from '@modules/auth/application';

/**
 * GRASP Indirection: checks the bearer token before any controller runs,
 * so controllers only receive a trusted `@UserId()`.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly tokens: AuthTokenService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const userId = await this.tokens.resolveUserId(bearerToken(request));
    if (userId === null) throw new UnauthorizedException('ابتدا وارد شوید');
    request.userId = userId;
    return true;
  }
}
