import { createTestApi, TestApi } from './helpers';

describe('Savings goals (FR8)', () => {
  let api: TestApi;
  beforeEach(async () => (api = await createTestApi()));
  afterEach(() => api.close());

  it('goal lifecycle: create, deposit, change target, delete', async () => {
    const token = await api.sara();
    let res = await api.call(
      'post',
      '/goals',
      { name: 'گوشی جدید', target_amount: 20_000_000, deadline: '2027-02-01' },
      token,
    );
    expect(res.status).toBe(201);
    const id = res.body.id;

    res = await api.call(
      'post',
      `/goals/${id}/deposit`,
      { amount: 5_000_000 },
      token,
    );
    expect(res.body).toMatchObject({
      progress_percent: 25,
      remaining_amount: 15_000_000,
      is_achieved: false,
    });

    res = await api.call(
      'put',
      `/goals/${id}`,
      { target_amount: 5_000_000 },
      token,
    );
    expect(res.body).toMatchObject({
      progress_percent: 100,
      is_achieved: true,
    });
    expect(
      (await api.call('delete', `/goals/${id}`, undefined, token)).status,
    ).toBe(204);
  });

  it('a deposit must be positive', async () => {
    const res = await api.call(
      'post',
      '/goals/1/deposit',
      { amount: 0 },
      await api.ali(),
    );
    expect(res.status).toBe(422);
  });
});
