import { Inject, Injectable } from '@nestjs/common';
import { DomainException } from '@common/exceptions/domain.exception';
import { IUserRepository, USER_REPOSITORY, UserEntity } from '../../domain';
import { LoginDto } from '../dtos/login.dto';
import { AuthTokenService } from '../services/auth-token.service';

/** UC2 Login (FR1). */
@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: IUserRepository,
    private readonly tokens: AuthTokenService,
  ) {}

  async execute(dto: LoginDto): Promise<{ token: string; user: UserEntity }> {
    const user = await this.users.findByEmail(dto.email);
    if (!user || !user.verifyPassword(dto.password)) {
      throw new DomainException('ایمیل یا رمز عبور اشتباه است', 'email');
    }
    return { token: await this.tokens.issue(user.id!), user };
  }
}
