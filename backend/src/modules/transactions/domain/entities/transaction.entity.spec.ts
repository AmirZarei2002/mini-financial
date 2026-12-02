import { DomainException } from '@common/exceptions/domain.exception';
import { TransactionEntity } from './transaction.entity';

describe('TransactionEntity', () => {
  it('R2: amount must be positive and type must be income or expense', () => {
    expect(
      () => new TransactionEntity(null, 1, 1, 6, 'expense', 0, '2026-11-01'),
    ).toThrow('بزرگ‌تر از صفر');
    expect(
      () =>
        new TransactionEntity(
          null,
          1,
          1,
          6,
          'gift' as never,
          100,
          '2026-11-01',
        ),
    ).toThrow(DomainException);
  });

  it('rejects a date that does not exist', () => {
    expect(
      () => new TransactionEntity(null, 1, 1, 6, 'expense', 100, '2026-02-30'),
    ).toThrow(DomainException);
  });
});
