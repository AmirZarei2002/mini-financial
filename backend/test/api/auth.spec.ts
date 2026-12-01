import { createTestApi, TestApi } from '../helpers';

describe('AuthController (FR1, NFR1)', () => {
  let api: TestApi;
  beforeEach(async () => (api = await createTestApi()));
  afterEach(() => api.app.close());

  it('register returns a token and the user, never the password hash', async () => {
    const { status, body } = await api.call('post', '/api/auth/register', { full_name: 'مریم کریمی', email: 'maryam@example.com', password: 'secret-pass' });
    expect(status).toBe(201);
    expect(body.data.user.email).toBe('maryam@example.com');
    expect(body.data.user.password_hash).toBeUndefined();
    expect((await api.call('get', '/api/me', undefined, body.data.token)).status).toBe(200);
  });

  it('register rejects a duplicate email and a short password', async () => {
    let res = await api.call('post', '/api/auth/register', { full_name: 'X', email: 'ali@example.com', password: 'secret-pass' });
    expect(res.status).toBe(422);
    expect(res.body.error.fields.email).toBeDefined();

    res = await api.call('post', '/api/auth/register', { full_name: 'X', email: 'new@example.com', password: '123' });
    expect(res.status).toBe(422);
    expect(res.body.error.fields.password).toBeDefined();
  });

  it('login works for a sample user and fails with a wrong password', async () => {
    const ok = await api.call('post', '/api/auth/login', { email: 'ali@example.com', password: 'password123' });
    expect(ok.status).toBe(200);
    expect(ok.body.data.user.full_name).toBe('علی رضایی');
    expect((await api.call('post', '/api/auth/login', { email: 'ali@example.com', password: 'wrong-pass' })).status).toBe(422);
  });

  it('protected routes need a valid token', async () => {
    expect((await api.call('get', '/api/accounts')).status).toBe(401);
    expect((await api.call('get', '/api/accounts', undefined, 'not-a-real-token')).status).toBe(401);
  });

  it('logout invalidates the token', async () => {
    const token = api.ali();
    expect((await api.call('post', '/api/auth/logout', undefined, token)).status).toBe(204);
    expect((await api.call('get', '/api/me', undefined, token)).status).toBe(401);
  });

  it('updates the profile', async () => {
    const { status, body } = await api.call('put', '/api/me', { full_name: 'علی رضایی‌نژاد' }, api.ali());
    expect([status, body.data.full_name]).toEqual([200, 'علی رضایی‌نژاد']);
  });
});
