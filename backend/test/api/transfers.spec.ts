import { createTestApi, TestApi } from '../helpers';

describe('TransfersController (FR6, R4, R5)', () => {
  let api: TestApi;
  beforeEach(async () => (api = await createTestApi()));
  afterEach(() => api.app.close());

  it('moves money between accounts, and deleting restores the balances', async () => {
    const token = api.ali();
    const [bank, cash] = [await api.balanceOf(2, token), await api.balanceOf(1, token)];

    const { status, body } = await api.call('post', '/api/transfers', { from_account_id: 2, to_account_id: 1, amount: 1_000_000, date: '2026-11-10' }, token);
    expect(status).toBe(201);
    expect([await api.balanceOf(2, token), await api.balanceOf(1, token)]).toEqual([bank - 1_000_000, cash + 1_000_000]);

    expect((await api.call('delete', `/api/transfers/${body.data.id}`, undefined, token)).status).toBe(204);
    expect(await api.balanceOf(2, token)).toBe(bank);
  });

  it('R5: the same account on both sides is rejected', async () => {
    const res = await api.call('post', '/api/transfers', { from_account_id: 2, to_account_id: 2, amount: 1000, date: '2026-11-10' }, api.ali());
    expect(res.status).toBe(422);
    expect(res.body.error.fields.to_account_id).toBeDefined();
  });

  it('cannot transfer to another user\'s account', async () => {
    expect((await api.call('post', '/api/transfers', { from_account_id: 2, to_account_id: 4, amount: 1000, date: '2026-11-10' }, api.ali())).status).toBe(422);
  });
});
