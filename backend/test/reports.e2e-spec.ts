import { createTestApi, TestApi } from './helpers';

describe('Reports and dashboard (FR9)', () => {
  let api: TestApi;
  beforeEach(async () => (api = await createTestApi()));
  afterEach(() => api.close());

  it('monthly report totals', async () => {
    const { status, body } = await api.call(
      'get',
      '/reports/monthly?month=2026-10',
      undefined,
      await api.ali(),
    );
    expect(status).toBe(200);
    expect(body).toMatchObject({
      total_income: 25_350_000,
      total_expense: 15_480_000,
      balance: 9_870_000,
      transaction_count: 9,
    });
    expect(body.expense_by_category[0]).toMatchObject({
      category_name: 'اجاره',
      total: 8_000_000,
    });
  });

  it('report for any period, and bad input', async () => {
    const res = await api.call(
      'get',
      '/reports?from=2026-09-01&to=2026-09-30',
      undefined,
      await api.sara(),
    );
    expect([res.status, res.body.total_income]).toEqual([200, 18_000_000]);

    const token = await api.ali();
    expect(
      (
        await api.call(
          'get',
          '/reports/monthly?month=2026-13',
          undefined,
          token,
        )
      ).status,
    ).toBe(400);
    expect(
      (await api.call('get', '/reports?from=2026-10-01', undefined, token))
        .status,
    ).toBe(400);
  });

  it('dashboard', async () => {
    const { status, body } = await api.call(
      'get',
      '/dashboard',
      undefined,
      await api.ali(),
    );
    expect(status).toBe(200);
    expect(body.month).toBe('2026-11');
    expect(body.accounts).toHaveLength(3);
    expect(body.total_balance).toBe(
      body.accounts.reduce(
        (s: number, a: { current_balance: number }) => s + a.current_balance,
        0,
      ),
    );
    expect(body.budgets).toHaveLength(4);
    expect(body.savings_goals).toHaveLength(2);
  });

  it('unknown routes return 404', async () => {
    const token = await api.ali();
    expect(
      (await api.call('get', '/nothing-here', undefined, token)).status,
    ).toBe(404);
    expect(
      (await api.call('patch', '/accounts', undefined, token)).status,
    ).toBe(404);
  });
});
