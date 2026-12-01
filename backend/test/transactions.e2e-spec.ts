import { createTestApi, failedFields, TestApi } from './helpers';

describe('Transactions (FR3, FR5, FR7, FR11, R2, R3)', () => {
  let api: TestApi;
  beforeEach(async () => (api = await createTestApi()));
  afterEach(() => api.close());

  const expense = {
    account_id: 1,
    category_id: 8,
    type: 'expense',
    amount: 1000,
    date: '2026-11-09',
  };

  it('adding an expense lowers the account balance', async () => {
    const token = await api.ali();
    const before = await api.balanceOf(1, token);
    const { status, body } = await api.call(
      'post',
      '/transactions',
      { ...expense, amount: 120_000, description: 'تاکسی', tag_ids: [1] },
      token,
    );
    expect(status).toBe(201);
    expect([body.category_name, body.tag_ids]).toEqual(['حمل و نقل', [1]]);
    expect(await api.balanceOf(1, token)).toBe(before - 120_000);
  });

  it('R2 and R3 are enforced', async () => {
    const token = await api.ali();
    const post = (body: object) =>
      api.call('post', '/transactions', body, token);
    const { category_id, ...withoutCategory } = expense;

    expect((await post({ ...expense, amount: -5 })).status).toBe(422); // R2
    expect((await post({ ...expense, category_id: 1 })).status).toBe(422); // R3: income category
    expect((await post(withoutCategory)).status).toBe(400); // R3: category is required
    expect((await post({ ...expense, date: '2026-13-40' })).status).toBe(400);
    expect(category_id).toBe(8);
  });

  it("cannot use another user's account or tags", async () => {
    const token = await api.sara();
    const res = await api.call('post', '/transactions', expense, token);
    expect([res.status, failedFields(res.body)]).toEqual([422, ['account_id']]);

    const tagged = await api.call(
      'post',
      '/transactions',
      { ...expense, account_id: 4, tag_ids: [1] },
      token,
    );
    expect([tagged.status, failedFields(tagged.body)]).toEqual([
      422,
      ['tag_ids'],
    ]); // tag 1 is Ali's
  });

  it('FR5: filters by category, date, type, amount, tag and text', async () => {
    const token = await api.ali();
    const count = async (query: string) =>
      (await api.call('get', `/transactions?${query}`, undefined, token)).body
        .length;
    expect(await count('category_id=9')).toBe(3); // three rent payments
    expect(await count('from=2026-10-01&to=2026-10-31&type=expense')).toBe(7);
    expect(await count('min_amount=20000000')).toBe(3); // three salaries
    expect(await count('tag_id=1')).toBe(4);
    expect(await count(`q=${encodeURIComponent('اجاره')}`)).toBe(3);
  });

  it('updates and deletes a transaction', async () => {
    const token = await api.ali();
    const { status, body } = await api.call(
      'put',
      '/transactions/3',
      { amount: 700_000, description: 'خرید هفتگی + میوه' },
      token,
    );
    expect(status).toBe(200);
    expect([body.amount, body.description, body.type]).toEqual([
      700_000,
      'خرید هفتگی + میوه',
      'expense',
    ]);

    expect(
      (await api.call('delete', '/transactions/3', undefined, token)).status,
    ).toBe(204);
    expect(
      (await api.call('get', '/transactions/3', undefined, token)).status,
    ).toBe(404);
  });

  it('R1: another user cannot read the transaction', async () => {
    const res = await api.call(
      'get',
      '/transactions/1',
      undefined,
      await api.sara(),
    );
    expect(res.status).toBe(404);
  });

  it('R6: an expense over the budget returns an alert', async () => {
    // Ali's restaurant budget: 1,500,000, already spent 950,000 in the period
    const { status, body } = await api.call(
      'post',
      '/transactions',
      { ...expense, category_id: 7, amount: 600_000, date: '2026-11-10' },
      await api.ali(),
    );
    expect(status).toBe(201);
    expect(body.budget_alerts).toHaveLength(1);
    expect(body.budget_alerts[0]).toContain('رستوران');
  });
});
