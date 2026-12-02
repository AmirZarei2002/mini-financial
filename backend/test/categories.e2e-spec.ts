import { createTestApi, TestApi } from './helpers';

describe('Categories (FR4, R3)', () => {
  let api: TestApi;
  beforeEach(async () => (api = await createTestApi()));
  afterEach(() => api.close());

  it("lists the default categories plus the user's own", async () => {
    const { body } = await api.call(
      'get',
      '/categories?type=expense',
      undefined,
      await api.ali(),
    );
    const names = body.map((c: { name: string }) => c.name);
    expect(body).toHaveLength(12); // 11 default expense categories + Ali's «باشگاه»
    expect(names).toContain('باشگاه');
    expect(names).not.toContain('تدریس خصوصی'); // Sara's
  });

  it('creates, renames and deletes a category', async () => {
    const token = await api.ali();
    let res = await api.call(
      'post',
      '/categories',
      { name: 'کافه', type: 'expense', color: '#795548' },
      token,
    );
    expect(res.status).toBe(201);
    const id = res.body.id;

    res = await api.call(
      'put',
      `/categories/${id}`,
      { name: 'کافه و قهوه' },
      token,
    );
    expect([res.status, res.body.name]).toEqual([200, 'کافه و قهوه']);
    expect(
      (await api.call('delete', `/categories/${id}`, undefined, token)).status,
    ).toBe(204);
  });

  it('R3: a duplicate name is rejected', async () => {
    const res = await api.call(
      'post',
      '/categories',
      { name: 'خوراک', type: 'expense' },
      await api.ali(),
    );
    expect(res.status).toBe(409);
  });

  it('default categories are read-only', async () => {
    const res = await api.call(
      'put',
      '/categories/6',
      { name: 'غذا' },
      await api.ali(),
    );
    expect(res.status).toBe(403);
  });

  it('a category in use cannot be deleted', async () => {
    // category 17 «باشگاه» is used by one of Ali's transactions
    const res = await api.call(
      'delete',
      '/categories/17',
      undefined,
      await api.ali(),
    );
    expect(res.status).toBe(409);
  });
});
