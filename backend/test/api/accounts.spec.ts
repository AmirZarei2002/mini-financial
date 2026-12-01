import { createTestApi, TestApi } from '../helpers';

describe('AccountsController (FR2, R1, R4)', () => {
  let api: TestApi;
  beforeEach(async () => (api = await createTestApi()));
  afterEach(() => api.app.close());

  it('lists only the user\'s own accounts with their current balance', async () => {
    const { status, body } = await api.call('get', '/api/accounts', undefined, api.ali());
    expect(status).toBe(200);
    expect(body.data).toHaveLength(3);
    // cash: 2,000,000 initial − 4,950,000 expenses + 3,500,000 transfers in
    expect(body.data[0].current_balance).toBe(550_000);
  });

  it('creates, updates and deletes an account', async () => {
    const token = api.ali();
    let res = await api.call('post', '/api/accounts', { name: 'کیف پول دیجیتال', type: 'wallet', initial_balance: 300_000 }, token);
    expect([res.status, res.body.data.current_balance]).toEqual([201, 300_000]);
    const id = res.body.data.id;

    res = await api.call('put', `/api/accounts/${id}`, { name: 'پی‌پینگ', is_active: false }, token);
    expect([res.status, res.body.data.name, res.body.data.is_active]).toEqual([200, 'پی‌پینگ', false]);

    expect((await api.call('delete', `/api/accounts/${id}`, undefined, token)).status).toBe(204);
    expect((await api.call('get', `/api/accounts/${id}`, undefined, token)).status).toBe(404);
  });

  it('returns field errors for invalid input', async () => {
    const res = await api.call('post', '/api/accounts', { name: 'X', type: 'crypto' }, api.ali());
    expect(res.status).toBe(422);
    expect(res.body.error.fields.type).toBeDefined();
    expect((await api.call('post', '/api/accounts', { type: 'cash' }, api.ali())).status).toBe(422);
  });

  it('a duplicate account name is a conflict', async () => {
    expect((await api.call('post', '/api/accounts', { name: 'کیف پول نقدی', type: 'cash' }, api.ali())).status).toBe(409);
  });

  it('R1: a user cannot see or delete another user\'s account', async () => {
    expect((await api.call('get', '/api/accounts/1', undefined, api.sara())).status).toBe(404);
    expect((await api.call('delete', '/api/accounts/1', undefined, api.sara())).status).toBe(404);
  });
});
