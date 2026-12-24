// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: EriTheRed aka Azelann Borde <azelann.borde@gmail.com>
//
// SPDX-License-Identifier: MIT

import { describe, expect, it } from 'vitest';

import { buildApp } from '../src/bootstrap/app.js';
import { createDatabase } from '../src/shared/infrastructure/create-database.js';

try {
  process.loadEnvFile();
} catch {
  // no .env (CI provides DATABASE_URL itself from step 4.5 on)
}

const databaseUrl = process.env['DATABASE_URL'];

function createTestApp() {
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not set');
  }
  return buildApp({ database: createDatabase(databaseUrl) });
}

function getSessionCookie(cookies: { name: string; value: string }[]) {
  const cookie = cookies[0];
  if (!cookie) {
    throw new Error('sign-up answered without a session cookie');
  }
  return cookie;
}

// better-auth introspects the real schema on its first request, so these run
// against a live database and stay skipped wherever none is configured
describe.skipIf(!databaseUrl)('session protection', () => {
  it('rejects anonymous requests and honours a sign-up cookie', async () => {
    expect.hasAssertions();

    const app = createTestApp();

    const anonymous = await app.inject({ method: 'GET', url: '/api/me' });

    expect(anonymous.statusCode).toBe(401);
    expect(anonymous.json()).toStrictEqual({ error: 'unauthorized' });

    const email = `me-${Date.now()}@test.dev`;
    const signUp = await app.inject({
      method: 'POST',
      url: '/api/auth/sign-up/email',
      payload: { email, password: 'password123', name: 'Me' },
    });

    expect(signUp.statusCode).toBe(200);

    const cookie = getSessionCookie(signUp.cookies);

    const me = await app.inject({
      method: 'GET',
      url: '/api/me',
      cookies: { [cookie.name]: cookie.value },
    });

    expect(me.statusCode).toBe(200);
    expect(me.json()).toMatchObject({ user: { email } });

    await app.close();
  });
});
