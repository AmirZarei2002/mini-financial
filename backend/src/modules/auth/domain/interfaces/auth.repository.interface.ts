import { UserEntity } from '../entities/user.entity';

export interface IUserRepository {
  findById(id: number): Promise<UserEntity | null>;
  findByEmail(email: string): Promise<UserEntity | null>;
  create(user: UserEntity): Promise<UserEntity>;
  update(user: UserEntity): Promise<UserEntity>;
}

export interface IApiTokenRepository {
  create(userId: number, tokenHash: string, expiresAt: string): Promise<void>;
  findUserId(tokenHash: string, now: string): Promise<number | null>;
  delete(tokenHash: string): Promise<void>;
}
