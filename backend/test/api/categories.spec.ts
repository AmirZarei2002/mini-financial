import { createTestApi, TestApi } from '../helpers';

describe('CategoriesController (FR4, R3)', () => {
  let api: TestApi;
  beforeEach(async () => (api = await createTestApi()));
  afterEach(() => api.app.close());

  it('lists the default categories plus the user\'s own', async () => {
    const { body } = await api.call('get', '/api/categories?type=expense', undefined, api.ali());
    const names = body.data.map((c: { name: string }) => c.name);
    expect(body.data).toHaveLength(12); // 11 default expense categories + Ali's «باشگاه»
    expect(names).toContain('باشگاه');
    expect(names).not.toContain('تدریس خصوصی'); // Sara's
  });

  it('creates, renames and deletes a category', async () => {
    const token = api.ali();
    let res = await api.call('post', '/api/categories', { name: 'کافه', type: 'expense', color: '#795548' }, token);
    expect(res.status).toBe(201);
    const id = res.body.data.id;

    res = await api.call('put', `/api/categories/${id}`, { name: 'کافه و قهوه' }, token);
    expect([res.status, res.body.data.name]).toEqual([200, 'کافه و قهوه']);
    expect((await api.call('delete', `/api/categories/${id}`, undefined, token)).status).toBe(204);
  });

  it('R3: a duplicate name is rejected', async () => {
    expect((await api.call('post', '/api/categories', { name: 'خوراک', type: 'expense' }, api.ali())).status).toBe(409);
  });

  it('default categories are read-only', async () => {
    expect((await api.call('put', '/api/categories/6', { name: 'غذا' }, api.ali())).status).toBe(403);
  });

  it('a category in use cannot be deleted', async () => {
    // category 17 «باشگاه» is used by one of Ali's transactions
    expect((await api.call('delete', '/api/categories/17', undefined, api.ali())).status).toBe(409);
  });
});
