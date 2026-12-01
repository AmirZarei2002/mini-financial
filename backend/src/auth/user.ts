import * as bcrypt from 'bcryptjs';
import { DomainError } from '../common/domain-error';
import { Rules } from '../common/rules';

export class User {
  static readonly MIN_PASSWORD_LENGTH = 8;
  static readonly CURRENCIES = ['IRT', 'IRR', 'USD', 'EUR'] as const;

  constructor(
    public id: number | null,
    public fullName: string,
    public email: string,
    private passwordHash: string,
    public currency = 'IRT',
    public createdAt: string | null = null,
  ) {}

  /** UC1 Register. The password is stored only as a bcrypt hash (NFR1). */
  static register(fullName: string, email: string, plainPassword: string): User {
    const normalized = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) throw new DomainError('ایمیل معتبر نیست', 'email');
    if ([...plainPassword].length < User.MIN_PASSWORD_LENGTH) {
      throw new DomainError(`رمز عبور باید حداقل ${User.MIN_PASSWORD_LENGTH} کاراکتر باشد`, 'password');
    }
    return new User(null, Rules.notBlank('full_name', fullName, 100), normalized, bcrypt.hashSync(plainPassword, 10));
  }

  /** Information Expert: only User knows its password hash, so it checks the password. */
  verifyPassword(plainPassword: string): boolean {
    return bcrypt.compareSync(plainPassword, this.passwordHash);
  }

  getPasswordHash(): string {
    return this.passwordHash;
  }

  updateProfile(fullName?: string, currency?: string): void {
    if (fullName !== undefined) this.fullName = Rules.notBlank('full_name', fullName, 100);
    if (currency !== undefined) this.currency = Rules.oneOf('currency', currency.toUpperCase(), User.CURRENCIES);
  }

  toJSON() {
    return { id: this.id, full_name: this.fullName, email: this.email, currency: this.currency, created_at: this.createdAt };
  }
}
