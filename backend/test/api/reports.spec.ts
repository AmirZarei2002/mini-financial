import { createTestApi, TestApi } from '../helpers';

describe('ReportsController (FR9)', () => {
  let api: TestApi;
  beforeEach(async () => (api = await createTestApi()));
  afterEach(() => api.app.close());

  it('monthly report totals', async () => {
    const { status, body } = await api.call('get', '/api/reports/monthly?month=2026-10', undefined, api.ali());
    expect(status).toBe(200);
    expect(body.data).toMatchObject({ total_income: 25_350_000, total_expense: 15_480_000, balance: 9_870_000, transaction_count: 9 });
    expect(body.data.expense_by_category[0]).toMatchObject({ category_name: 'اجاره', total: 8_000_000 });
  });

  it('report for any period, and bad input', async () => {
    const res = await api.call('get', '/api/reports?from=2026-09-01&to=2026-09-30', undefined, api.sara());
    expect([res.status, res.body.data.total_income]).toEqual([200, 18_000_000]);
    expect((await api.call('get', '/api/reports/monthly?month=2026-13', undefined, api.ali())).status).toBe(422);
    expect((await api.call('get', '/api/reports?from=2026-10-01', undefined, api.ali())).status).toBe(422);
  });

  it('dashboard', async () => {
    const { status, body } = await api.call('get', '/api/dashboard', undefined, api.ali());
    const d = body.data;
    expect(status).toBe(200);
    expect(d.month).toBe('2026-11');
    expect(d.accounts).toHaveLength(3);
    expect(d.total_balance).toBe(d.accounts.reduce((s: number, a: { current_balance: number }) => s + a.current_balance, 0));
    expect(d.budgets).toHaveLength(4);
    expect(d.savings_goals).toHaveLength(2);
  });

  it('unknown routes return 404', async () => {
    expect((await api.call('get', '/api/nothing-here', undefined, api.ali())).status).toBe(404);
    expect((await api.call('patch', '/api/accounts', undefined, api.ali())).status).toBe(404);
  });
});
