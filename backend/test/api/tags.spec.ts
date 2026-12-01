import { createTestApi, TestApi } from '../helpers';

describe('TagsController (FR11)', () => {
  let api: TestApi;
  beforeEach(async () => (api = await createTestApi()));
  afterEach(() => api.app.close());

  it('creates, renames and deletes a tag', async () => {
    const token = api.ali();
    expect((await api.call('get', '/api/tags', undefined, token)).body.data).toHaveLength(3);

    let res = await api.call('post', '/api/tags', { name: 'سفر' }, token);
    expect(res.status).toBe(201);
    const id = res.body.data.id;

    res = await api.call('put', `/api/tags/${id}`, { name: 'سفر کاری' }, token);
    expect([res.status, res.body.data.name]).toEqual([200, 'سفر کاری']);
    expect((await api.call('delete', `/api/tags/${id}`, undefined, token)).status).toBe(204);
  });

  it('deleting a tag removes it from transactions', async () => {
    const token = api.ali();
    await api.call('delete', '/api/tags/1', undefined, token);
    expect((await api.call('get', '/api/transactions/2', undefined, token)).body.data.tag_ids).toEqual([]);
  });
});
