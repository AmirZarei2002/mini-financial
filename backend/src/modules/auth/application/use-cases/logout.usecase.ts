import { Injectable } from '@nestjs/common';
import { AuthTokenService } from '../services/auth-token.service';

/** UC2 Logout (FR1). */
@Injectable()
export class LogoutUseCase {
  constructor(private readonly tokens: AuthTokenService) {}

  async execute(token: string): Promise<void> {
    await this.tokens.revoke(token);
  }
}
