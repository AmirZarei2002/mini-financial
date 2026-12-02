import { createTestApi, TestApi } from './helpers';

describe('Tags (FR11)', () => {
  let api: TestApi;
  beforeEach(async () => (api = await createTestApi()));
  afterEach(() => api.close());

  it('creates, renames and deletes a tag', async () => {
    const token = await api.ali();
    expect(
      (await api.call('get', '/tags', undefined, token)).body,
    ).toHaveLength(3);

    let res = await api.call('post', '/tags', { name: 'سفر' }, token);
    expect(res.status).toBe(201);
    const id = res.body.id;

    res = await api.call('put', `/tags/${id}`, { name: 'سفر کاری' }, token);
    expect([res.status, res.body.name]).toEqual([200, 'سفر کاری']);
    expect(
      (await api.call('delete', `/tags/${id}`, undefined, token)).status,
    ).toBe(204);
  });

  it('deleting a tag removes it from transactions', async () => {
    const token = await api.ali();
    await api.call('delete', '/tags/1', undefined, token);
    const res = await api.call('get', '/transactions/2', undefined, token);
    expect(res.body.tag_ids).toEqual([]);
  });
});
