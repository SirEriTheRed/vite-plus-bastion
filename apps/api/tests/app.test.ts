// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: EriTheRed aka Azelann Borde <azelann.borde@gmail.com>
//
// SPDX-License-Identifier: MIT

import type { Pool } from 'pg';
import { describe, expect, it, vi } from 'vitest';

import { buildApp } from '../src/bootstrap/app.js';

function createFakePool(): Pool {
  // "connect" is how better-auth duck-types a pg pool, without it the adapter init rejects
  return {
    connect: vi.fn<(connection: string) => void>(),
    end: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
  } as unknown as Pool;
}

describe(buildApp, () => {
  it('answers the health check', async () => {
    expect.hasAssertions();

    const app = buildApp({ database: createFakePool() });

    const response = await app.inject({ method: 'GET', url: '/api/health' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toStrictEqual({ status: 'ok' });

    await app.close();
  });

  it('exposes the database on the instance', () => {
    expect.hasAssertions();

    const database = createFakePool();

    expect(buildApp({ database }).database).toBe(database);
  });

  it('closes the database when the app shuts down', async () => {
    expect.hasAssertions();

    const end = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
    const app = buildApp({
      database: { connect: vi.fn<(connection: string) => void>(), end } as unknown as Pool,
    });

    await app.close();

    expect(end).toHaveBeenCalledExactlyOnceWith();
  });
});
