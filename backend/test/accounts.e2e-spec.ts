import { createTestApi, failedFields, TestApi } from './helpers';

describe('Accounts (FR2, R1, R4)', () => {
  let api: TestApi;
  beforeEach(async () => (api = await createTestApi()));
  afterEach(() => api.close());

  it("lists only the user's own accounts with their current balance", async () => {
    const { status, body } = await api.call(
      'get',
      '/accounts',
      undefined,
      await api.ali(),
    );
    expect(status).toBe(200);
    expect(body).toHaveLength(3);
    // cash: 2,000,000 initial − 4,950,000 expenses + 3,500,000 transfers in
    expect(body[0].current_balance).toBe(550_000);
  });

  it('creates, updates and deletes an account', async () => {
    const token = await api.ali();
    let res = await api.call(
      'post',
      '/accounts',
      { name: 'کیف پول دیجیتال', type: 'wallet', initial_balance: 300_000 },
      token,
    );
    expect([res.status, res.body.current_balance]).toEqual([201, 300_000]);
    const id = res.body.id;

    res = await api.call(
      'put',
      `/accounts/${id}`,
      { name: 'پی‌پینگ', is_active: false },
      token,
    );
    expect([res.status, res.body.name, res.body.is_active]).toEqual([
      200,
      'پی‌پینگ',
      false,
    ]);

    expect(
      (await api.call('delete', `/accounts/${id}`, undefined, token)).status,
    ).toBe(204);
    expect(
      (await api.call('get', `/accounts/${id}`, undefined, token)).status,
    ).toBe(404);
  });

  it('returns field errors for invalid input', async () => {
    const token = await api.ali();
    const res = await api.call(
      'post',
      '/accounts',
      { name: 'X', type: 'crypto' },
      token,
    );
    expect([res.status, failedFields(res.body)]).toEqual([400, ['type']]);
    expect(
      (await api.call('post', '/accounts', { type: 'cash' }, token)).status,
    ).toBe(400);
  });

  it('a duplicate account name is a conflict', async () => {
    const res = await api.call(
      'post',
      '/accounts',
      { name: 'کیف پول نقدی', type: 'cash' },
      await api.ali(),
    );
    expect(res.status).toBe(409);
  });

  it("R1: a user cannot see or delete another user's account", async () => {
    const token = await api.sara();
    expect(
      (await api.call('get', '/accounts/1', undefined, token)).status,
    ).toBe(404);
    expect(
      (await api.call('delete', '/accounts/1', undefined, token)).status,
    ).toBe(404);
  });
});
