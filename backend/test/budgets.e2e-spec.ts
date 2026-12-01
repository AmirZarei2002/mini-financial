import { createTestApi, TestApi } from './helpers';

describe('Budgets (FR7, R6)', () => {
  let api: TestApi;
  beforeEach(async () => (api = await createTestApi()));
  afterEach(() => api.close());

  it('lists budgets with their spending status', async () => {
    const { body } = await api.call(
      'get',
      '/budgets?active_on=2026-11-10',
      undefined,
      await api.ali(),
    );
    expect(body).toHaveLength(4);
    expect(body[0]).toMatchObject({
      category_name: 'خوراک',
      spent: 480_000,
      remaining: 2_520_000,
      is_over_budget: false,
    });
  });

  it('creates, updates and deletes a budget', async () => {
    const token = await api.ali();
    let res = await api.call(
      'post',
      '/budgets',
      {
        category_id: 8,
        amount: 100_000,
        period_start: '2026-08-23',
        period_end: '2026-09-22',
      },
      token,
    );
    expect(res.status).toBe(201);
    // transport in that period: 150,000 → over budget
    expect(res.body).toMatchObject({ spent: 150_000, is_over_budget: true });
    expect(res.body.alert).not.toBeNull();
    const id = res.body.id;

    res = await api.call('put', `/budgets/${id}`, { amount: 200_000 }, token);
    expect(res.body).toMatchObject({ is_over_budget: false, alert: null });
    expect(
      (await api.call('delete', `/budgets/${id}`, undefined, token)).status,
    ).toBe(204);
  });

  it('needs an expense category and a valid period', async () => {
    const token = await api.ali();
    const incomeCategory = await api.call(
      'post',
      '/budgets',
      {
        category_id: 1,
        amount: 1000,
        period_start: '2026-11-01',
        period_end: '2026-11-30',
      },
      token,
    );
    expect(incomeCategory.status).toBe(422);

    const backwards = await api.call(
      'post',
      '/budgets',
      {
        category_id: 8,
        amount: 1000,
        period_start: '2026-11-30',
        period_end: '2026-11-01',
      },
      token,
    );
    expect(backwards.status).toBe(422);
  });
});
