import { createHash, randomBytes } from 'crypto';
import { Inject, Injectable } from '@nestjs/common';
import { ClockService } from '@shared/services/clock.service';
import { API_TOKEN_REPOSITORY, IApiTokenRepository } from '../../domain';

const TOKEN_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;
const sha256 = (token: string) =>
  createHash('sha256').update(token).digest('hex');

/** GRASP High Cohesion: issues, checks and revokes login tokens. Only a SHA-256 of each token is stored. */
@Injectable()
export class AuthTokenService {
  constructor(
    @Inject(API_TOKEN_REPOSITORY)
    private readonly tokens: IApiTokenRepository,
    private readonly clock: ClockService,
  ) {}

  async issue(userId: number): Promise<string> {
    const token = randomBytes(32).toString('hex');
    await this.tokens.create(
      userId,
      sha256(token),
      this.clock.timestamp(TOKEN_LIFETIME_MS),
    );
    return token;
  }

  async resolveUserId(token: string | null): Promise<number | null> {
    if (!token) return null;
    return this.tokens.findUserId(sha256(token), this.clock.timestamp());
  }

  async revoke(token: string): Promise<void> {
    await this.tokens.delete(sha256(token));
  }
}
