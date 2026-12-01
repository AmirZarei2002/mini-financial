import { createTestApi, failedFields, TestApi } from './helpers';

describe('Transfers (FR6, R4, R5)', () => {
  let api: TestApi;
  beforeEach(async () => (api = await createTestApi()));
  afterEach(() => api.close());

  it('moves money between accounts, and deleting restores the balances', async () => {
    const token = await api.ali();
    const [bank, cash] = [
      await api.balanceOf(2, token),
      await api.balanceOf(1, token),
    ];

    const { status, body } = await api.call(
      'post',
      '/transfers',
      {
        from_account_id: 2,
        to_account_id: 1,
        amount: 1_000_000,
        date: '2026-11-10',
      },
      token,
    );
    expect(status).toBe(201);
    expect([
      await api.balanceOf(2, token),
      await api.balanceOf(1, token),
    ]).toEqual([bank - 1_000_000, cash + 1_000_000]);

    expect(
      (await api.call('delete', `/transfers/${body.id}`, undefined, token))
        .status,
    ).toBe(204);
    expect(await api.balanceOf(2, token)).toBe(bank);
  });

  it('R5: the same account on both sides is rejected', async () => {
    const res = await api.call(
      'post',
      '/transfers',
      {
        from_account_id: 2,
        to_account_id: 2,
        amount: 1000,
        date: '2026-11-10',
      },
      await api.ali(),
    );
    expect([res.status, failedFields(res.body)]).toEqual([
      422,
      ['to_account_id'],
    ]);
  });

  it("cannot transfer to another user's account", async () => {
    const res = await api.call(
      'post',
      '/transfers',
      {
        from_account_id: 2,
        to_account_id: 4,
        amount: 1000,
        date: '2026-11-10',
      },
      await api.ali(),
    );
    expect(res.status).toBe(422);
  });
});
