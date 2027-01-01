// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: EriTheRed aka Azelann Borde <azelann.borde@gmail.com>
//
// SPDX-License-Identifier: MIT

import net from 'node:net';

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

function getListenPort(address: string | { port: number } | null) {
  if (typeof address === 'object' && address !== null) {
    return address.port;
  }
  throw new Error('server is not listening on a TCP port');
}

// better-auth introspects the real schema on its first request, so these run
// against a live database and stay skipped wherever none is configured
describe.skipIf(!databaseUrl)('session protection', () => {
  it('rejects anonymous requests and honours a sign-up cookie', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    // the row is created against the real database, so it is removed again:
    // leaked fixtures pile up as phantom accounts in the member picker
    const email = `me-${Date.now()}@test.dev`;
    try {
      const anonymous = await app.inject({ method: 'GET', url: '/api/me' });

      expect(anonymous.statusCode).toBe(401);
      expect(anonymous.json()).toStrictEqual({ error: 'unauthorized' });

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
    } finally {
      await app.database.query('delete from "user" where "email" = $1', [email]);
      await app.close();
    }
  });

  it('proxies a GET through the auth catch-all without a body', async () => {
    expect.hasAssertions();

    const app = createTestApp();

    const session = await app.inject({ method: 'GET', url: '/api/auth/get-session' });

    expect(session.statusCode).toBe(200);
    expect(session.body).toBe('null');

    await app.close();
  });

  // HTTP/1.0 allows requests without a Host header, which Fastify's inject
  // cannot produce — a raw socket is the only way to reach that fallback
  it('falls back to localhost for a request without a Host header', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    await app.listen({ port: 0, host: '127.0.0.1' });

    const port = getListenPort(app.server.address());
    const raw = await new Promise<string>((resolve, reject) => {
      const socket = net.connect(port, '127.0.0.1', () => {
        socket.write('GET /api/auth/get-session HTTP/1.0\r\n\r\n');
      });
      let data = '';
      socket.on('data', (chunk) => {
        data += chunk.toString();
      });
      socket.on('end', () => {
        resolve(data);
      });
      socket.on('error', reject);
    });

    // Node always answers HTTP/1.1, even to a 1.0 request
    expect(raw.startsWith('HTTP/1.1 200 ')).toBe(true);
    expect(raw.endsWith('\r\n\r\nnull')).toBe(true);

    await app.close();
  });
});
