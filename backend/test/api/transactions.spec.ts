import { createTestApi, TestApi } from '../helpers';

describe('TransactionsController (FR3, FR5, FR7, FR11, R2, R3)', () => {
  let api: TestApi;
  beforeEach(async () => (api = await createTestApi()));
  afterEach(() => api.app.close());

  const expense = { account_id: 1, category_id: 8, type: 'expense', amount: 1000, date: '2026-11-09' };

  it('adding an expense lowers the account balance', async () => {
    const token = api.ali();
    const before = await api.balanceOf(1, token);
    const { status, body } = await api.call('post', '/api/transactions', { ...expense, amount: 120_000, description: 'تاکسی', tag_ids: [1] }, token);

    expect(status).toBe(201);
    expect([body.data.category_name, body.data.tag_ids]).toEqual(['حمل و نقل', [1]]);
    expect(await api.balanceOf(1, token)).toBe(before - 120_000);
  });

  it('R2 and R3 are enforced', async () => {
    const token = api.ali();
    const { category_id, ...withoutCategory } = expense;
    expect((await api.call('post', '/api/transactions', { ...expense, amount: -5 }, token)).status).toBe(422);
    expect((await api.call('post', '/api/transactions', { ...expense, category_id: 1 }, token)).status).toBe(422); // income category
    expect((await api.call('post', '/api/transactions', withoutCategory, token)).status).toBe(422);
    expect((await api.call('post', '/api/transactions', { ...expense, date: '2026-13-40' }, token)).status).toBe(422);
    expect(category_id).toBe(8);
  });

  it('cannot use another user\'s account or tags', async () => {
    const token = api.sara();
    const res = await api.call('post', '/api/transactions', expense, token);
    expect(res.status).toBe(422);
    expect(res.body.error.fields.account_id).toBeDefined();
    expect((await api.call('post', '/api/transactions', { ...expense, account_id: 4, tag_ids: [1] }, token)).status).toBe(422); // tag 1 is Ali's
  });

  it('FR5: filters by category, date, type, amount, tag and text', async () => {
    const token = api.ali();
    const count = async (query: string) => (await api.call('get', `/api/transactions?${query}`, undefined, token)).body.data.length;
    expect(await count('category_id=9')).toBe(3); // three rent payments
    expect(await count('from=2026-10-01&to=2026-10-31&type=expense')).toBe(7);
    expect(await count('min_amount=20000000')).toBe(3); // three salaries
    expect(await count('tag_id=1')).toBe(4);
    expect(await count(`q=${encodeURIComponent('اجاره')}`)).toBe(3);
  });

  it('updates and deletes a transaction', async () => {
    const token = api.ali();
    const { status, body } = await api.call('put', '/api/transactions/3', { amount: 700_000, description: 'خرید هفتگی + میوه' }, token);
    expect(status).toBe(200);
    expect([body.data.amount, body.data.description, body.data.type]).toEqual([700_000, 'خرید هفتگی + میوه', 'expense']);

    expect((await api.call('delete', '/api/transactions/3', undefined, token)).status).toBe(204);
    expect((await api.call('get', '/api/transactions/3', undefined, token)).status).toBe(404);
  });

  it('R1: another user cannot read the transaction', async () => {
    expect((await api.call('get', '/api/transactions/1', undefined, api.sara())).status).toBe(404);
  });

  it('R6: an expense over the budget returns an alert', async () => {
    // Ali's restaurant budget: 1,500,000, already spent 950,000 in the period
    const { status, body } = await api.call('post', '/api/transactions', { ...expense, category_id: 7, amount: 600_000, date: '2026-11-10' }, api.ali());
    expect(status).toBe(201);
    expect(body.data.budget_alerts).toHaveLength(1);
    expect(body.data.budget_alerts[0]).toContain('رستوران');
  });
});
