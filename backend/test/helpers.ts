import { copyFileSync, rmSync } from 'fs';
import { join } from 'path';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';
import { AuthTokenService } from '../src/modules/auth/application';
import { ClockService } from '../src/shared/services/clock.service';
import { TEMPLATE_DB, TEST_DB_DIR } from './global-setup';

export const TODAY = '2026-11-10T12:00:00Z';

type Method = 'get' | 'post' | 'put' | 'delete' | 'patch';

export interface TestApi {
  app: INestApplication;
  call(
    method: Method,
    url: string,
    body?: object,
    token?: string,
  ): Promise<{ status: number; body: any }>;
  ali(): Promise<string>;
  sara(): Promise<string>;
  balanceOf(accountId: number, token: string): Promise<number>;
  setToday(isoDate: string): void;
  close(): Promise<void>;
}

let counter = 0;

/**
 * Boots the real Nest app on a fresh copy of the seeded test database
 * (sample data: Ali = user 1, Sara = user 2) with a fixed "today".
 */
export async function createTestApi(now: string = TODAY): Promise<TestApi> {
  const dbFile = join(TEST_DB_DIR, `test-${process.pid}-${++counter}.db`);
  copyFileSync(TEMPLATE_DB, dbFile);
  process.env.DATABASE_URL = `file:${dbFile}`;
  process.env.THROTTLE_LIMIT = '100000';

  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app = configureApp(moduleRef.createNestApplication({ logger: false }));
  await app.init();
  const clock = app.get(ClockService);
  clock.setNow(now);

  const api: TestApi = {
    app,
    async call(method, url, body, token) {
      let req = request(app.getHttpServer())[method](`/api/v1${url}`);
      if (token) req = req.set('Authorization', `Bearer ${token}`);
      const res = body ? await req.send(body) : await req;
      return { status: res.status, body: res.body };
    },
    /** Signs a sample user in without bcrypt (the real login flow is covered in auth.e2e-spec). */
    ali: () => app.get(AuthTokenService).issue(1),
    sara: () => app.get(AuthTokenService).issue(2),
    async balanceOf(accountId, token) {
      const res = await api.call(
        'get',
        `/accounts/${accountId}`,
        undefined,
        token,
      );
      return res.body.current_balance;
    },
    setToday: (isoDate) => clock.setNow(isoDate),
    async close() {
      await app.close();
      rmSync(dbFile, { force: true });
    },
  };
  return api;
}

/** `{ errors: [{ property, errors }] }` → the list of properties that failed. */
export const failedFields = (body: { errors?: { property: string }[] }) =>
  (body.errors ?? []).map((e) => e.property);
