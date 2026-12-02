import { createTestApi, failedFields, TestApi } from './helpers';

describe('Auth (FR1, NFR1)', () => {
  let api: TestApi;
  beforeEach(async () => (api = await createTestApi()));
  afterEach(() => api.close());

  it('register returns a token and the user, never the password hash', async () => {
    const { status, body } = await api.call('post', '/auth/register', {
      full_name: 'مریم کریمی',
      email: 'maryam@example.com',
      password: 'secret-pass',
    });
    expect(status).toBe(201);
    expect(body.user.email).toBe('maryam@example.com');
    expect(body.user.password_hash).toBeUndefined();
    expect((await api.call('get', '/me', undefined, body.token)).status).toBe(
      200,
    );
  });

  it('register rejects a duplicate email and a short password', async () => {
    let res = await api.call('post', '/auth/register', {
      full_name: 'X',
      email: 'ali@example.com',
      password: 'secret-pass',
    });
    expect([res.status, failedFields(res.body)]).toEqual([422, ['email']]);

    res = await api.call('post', '/auth/register', {
      full_name: 'X',
      email: 'new@example.com',
      password: '123',
    });
    expect([res.status, failedFields(res.body)]).toEqual([422, ['password']]);
  });

  it('login works for a sample user and fails with a wrong password', async () => {
    const ok = await api.call('post', '/auth/login', {
      email: 'ali@example.com',
      password: 'password123',
    });
    expect([ok.status, ok.body.user.full_name]).toEqual([200, 'علی رضایی']);

    const bad = await api.call('post', '/auth/login', {
      email: 'ali@example.com',
      password: 'wrong-pass',
    });
    expect(bad.status).toBe(422);
  });

  it('protected routes need a valid token', async () => {
    expect((await api.call('get', '/accounts')).status).toBe(401);
    expect((await api.call('get', '/accounts', undefined, 'fake')).status).toBe(
      401,
    );
  });

  it('logout invalidates the token', async () => {
    const token = await api.ali();
    expect(
      (await api.call('post', '/auth/logout', undefined, token)).status,
    ).toBe(204);
    expect((await api.call('get', '/me', undefined, token)).status).toBe(401);
  });

  it('updates the profile', async () => {
    const { status, body } = await api.call(
      'put',
      '/me',
      { full_name: 'علی رضایی‌نژاد' },
      await api.ali(),
    );
    expect([status, body.full_name]).toEqual([200, 'علی رضایی‌نژاد']);
  });
});
