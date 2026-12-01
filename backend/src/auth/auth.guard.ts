import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ApiError } from '../common/api-exception.filter';
import { bearerToken, IS_PUBLIC } from '../common/auth.decorators';
import { AuthService } from './auth.service';

/**
 * GRASP Indirection: checks the bearer token before any controller runs,
 * so controllers only receive a trusted `@UserId()`.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly auth: AuthService,
    private readonly reflector: Reflector,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [context.getHandler(), context.getClass()])) return true;

    const request = context.switchToHttp().getRequest();
    const userId = this.auth.resolveUserId(bearerToken(request));
    if (userId === null) throw ApiError.unauthorized();
    request.userId = userId;
    return true;
  }
}
