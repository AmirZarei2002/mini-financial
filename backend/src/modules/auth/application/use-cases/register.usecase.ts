import { Inject, Injectable } from '@nestjs/common';
import { DomainException } from '@common/exceptions/domain.exception';
import { IUserRepository, USER_REPOSITORY, UserEntity } from '../../domain';
import { RegisterDto } from '../dtos/register.dto';
import { AuthTokenService } from '../services/auth-token.service';

/** UC1 Register (FR1). */
@Injectable()
export class RegisterUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: IUserRepository,
    private readonly tokens: AuthTokenService,
  ) {}

  async execute(
    dto: RegisterDto,
  ): Promise<{ token: string; user: UserEntity }> {
    if (await this.users.findByEmail(dto.email)) {
      throw new DomainException('این ایمیل قبلا ثبت شده است', 'email');
    }
    const user = await this.users.create(
      UserEntity.register(dto.full_name, dto.email, dto.password),
    );
    return { token: await this.tokens.issue(user.id!), user };
  }
}
