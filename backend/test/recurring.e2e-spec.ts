import { createTestApi, TestApi } from './helpers';

describe('Recurring transactions (FR10, UC12)', () => {
  let api: TestApi;
  beforeEach(async () => (api = await createTestApi()));
  afterEach(() => api.close());

  it('creates a recurring item and runs it once', async () => {
    const token = await api.ali();
    let res = await api.call(
      'post',
      '/recurring',
      {
        account_id: 2,
        category_id: 12,
        type: 'expense',
        amount: 199_000,
        frequency: 'monthly',
        start_on: '2026-11-15',
        description: 'اشتراک فیلیمو',
      },
      token,
    );
    expect(res.status).toBe(201);

    res = await api.call(
      'post',
      `/recurring/${res.body.id}/run`,
      undefined,
      token,
    );
    expect(res.status).toBe(201);
    expect([
      res.body.transaction.date,
      res.body.transaction.amount,
      res.body.recurring.next_run_on,
    ]).toEqual(['2026-11-15', 199_000, '2026-12-15']);
  });

  it('run-due catches up missed periods and never runs twice', async () => {
    api.setToday('2027-01-05T08:00:00Z'); // each of Ali's 3 monthly items is due twice
    const token = await api.ali();
    const first = await api.call(
      'post',
      '/recurring/run-due',
      undefined,
      token,
    );
    expect(first.status).toBe(200);
    expect(first.body.created).toHaveLength(6);

    const second = await api.call(
      'post',
      '/recurring/run-due',
      undefined,
      token,
    );
    expect(second.body.created).toHaveLength(0);
  });

  it('a paused item does not run', async () => {
    api.setToday('2026-11-30T08:00:00Z');
    const token = await api.ali();
    await api.call('post', '/recurring/1/pause', undefined, token);

    const { body } = await api.call(
      'post',
      '/recurring/run-due',
      undefined,
      token,
    );
    expect(body.created).toHaveLength(1); // only the rent runs; the salary is paused
    expect(
      (await api.call('post', '/recurring/1/run', undefined, token)).status,
    ).toBe(422);
  });

  it('validates input and ownership', async () => {
    const token = await api.ali();
    const bad = {
      account_id: 2,
      category_id: 9,
      type: 'expense',
      amount: 100,
      frequency: 'hourly',
      start_on: '2026-11-15',
    };
    expect((await api.call('post', '/recurring', bad, token)).status).toBe(400);
    expect(
      (await api.call('delete', '/recurring/4', undefined, token)).status,
    ).toBe(404); // item 4 is Sara's
  });
});
