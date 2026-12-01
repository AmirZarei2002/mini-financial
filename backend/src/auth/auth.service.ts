import { Injectable } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { Clock } from '../common/clock';
import { DomainError } from '../common/domain-error';
import { TokensRepository } from './tokens.repository';
import { User } from './user';
import { UsersRepository } from './users.repository';

const TOKEN_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;

/** GRASP High Cohesion: only sign-up, sign-in, sign-out and token checks (FR1, NFR1). */
@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersRepository,
    private readonly tokens: TokensRepository,
    private readonly clock: Clock,
  ) {}

  register(fullName: string, email: string, password: string): User {
    if (this.users.findByEmail(email)) throw new DomainError('این ایمیل قبلا ثبت شده است', 'email');
    return this.users.save(User.register(fullName, email, password));
  }

  login(email: string, password: string): { token: string; user: User } {
    const user = this.users.findByEmail(email);
    if (!user || !user.verifyPassword(password)) throw new DomainError('ایمیل یا رمز عبور اشتباه است', 'email');
    return { token: this.issueToken(user), user };
  }

  issueToken(user: User): string {
    const token = randomBytes(32).toString('hex');
    this.tokens.create(user.id!, token, this.clock.timestamp(TOKEN_LIFETIME_MS));
    return token;
  }

  logout(token: string): void {
    this.tokens.delete(token);
  }

  resolveUserId(token: string | null): number | null {
    return token ? this.tokens.findUserId(token, this.clock.timestamp()) : null;
  }
}
