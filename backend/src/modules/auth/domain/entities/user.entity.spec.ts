import { DomainException } from '@common/exceptions/domain.exception';
import { UserEntity } from './user.entity';

describe('UserEntity', () => {
  it('register() hashes the password and validates input', () => {
    const user = UserEntity.register(
      'مریم',
      'Maryam@Example.com',
      'secret-pass',
    );
    expect(user.email).toBe('maryam@example.com');
    expect(user.getPasswordHash()).not.toBe('secret-pass');
    expect(user.verifyPassword('secret-pass')).toBe(true);
    expect(() =>
      UserEntity.register('مریم', 'not-an-email', 'secret-pass'),
    ).toThrow(DomainException);
    expect(() => UserEntity.register('مریم', 'm@example.com', 'short')).toThrow(
      DomainException,
    );
  });
});
