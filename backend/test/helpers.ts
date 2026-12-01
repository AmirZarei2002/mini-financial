import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomBytes } from 'crypto';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { TokensRepository } from '../src/auth/tokens.repository';
import { Clock } from '../src/common/clock';
import { Database } from '../src/database/database';

export const TODAY = '2026-11-10T12:00:00Z';

type Method = 'get' | 'post' | 'put' | 'delete' | 'patch';

export interface TestApi {
  app: INestApplication;
  call(method: Method, url: string, body?: object, token?: string): Promise<{ status: number; body: any }>;
  tokenFor(userId: number): string;
  ali(): string;
  sara(): string;
  balanceOf(accountId: number, token: string): Promise<number>;
}

/**
 * Boots the real Nest app with a fresh in-memory SQLite database built from
 * database/schema.sql (sample data: Ali = user 1, Sara = user 2) and a fixed clock.
 */
export async function createTestApi(now: string = TODAY): Promise<TestApi> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(Database)
    .useFactory({ factory: () => Database.open(':memory:') })
    .overrideProvider(Clock)
    .useValue(new Clock(now))
    .compile();
  const app = configureApp(moduleRef.createNestApplication({ logger: false }));
  await app.init();

  const api: TestApi = {
    app,
    async call(method, url, body, token) {
      let req = request(app.getHttpServer())[method](url);
      if (token) req = req.set('Authorization', `Bearer ${token}`);
      const res = body ? await req.send(body) : await req;
      return { status: res.status, body: res.body };
    },
    /** Signs a sample user in quickly (skips bcrypt; the real login flow is covered in auth.spec). */
    tokenFor(userId) {
      const token = randomBytes(16).toString('hex');
      app.get(TokensRepository).create(userId, token, '2099-01-01 00:00:00');
      return token;
    },
    ali: () => api.tokenFor(1),
    sara: () => api.tokenFor(2),
    async balanceOf(accountId, token) {
      return (await api.call('get', `/api/accounts/${accountId}`, undefined, token)).body.data.current_balance;
    },
  };
  return api;
}
