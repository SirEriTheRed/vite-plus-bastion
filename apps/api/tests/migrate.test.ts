// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: EriTheRed aka Azelann Borde <azelann.borde@gmail.com>
//
// SPDX-License-Identifier: MIT

import { fileURLToPath } from 'node:url';

import type { Pool } from 'pg';
import { describe, expect, it, vi } from 'vitest';

import {
  getPendingMigrations,
  handlePendingMigrations,
} from '../src/shared/infrastructure/migrate.js';

const migrationsDirectory = fileURLToPath(new URL('./fixtures/migrations', import.meta.url));

function createFakeClient() {
  const queries: string[] = [];
  return {
    queries,
    query: vi.fn<(text: string) => Promise<{ rows: never[] }>>(async (text: string) => {
      queries.push(text);
      return { rows: [] };
    }),
    release: vi.fn<() => void>(),
  };
}

function createFakePool(options: {
  client: ReturnType<typeof createFakeClient>;
  applied: string[];
}): Pool {
  return {
    query: vi.fn<(text: string) => Promise<{ rows: { filename: string }[] }>>(
      async (text: string) =>
        text.includes('FROM schema_migrations')
          ? { rows: options.applied.map((filename) => ({ filename })) }
          : { rows: [] }
    ),
    connect: vi.fn<() => Promise<ReturnType<typeof createFakeClient>>>(async () => options.client),
  } as unknown as Pool;
}

describe(getPendingMigrations, () => {
  it('returns every file when nothing is applied yet', () => {
    expect.hasAssertions();

    const pending = getPendingMigrations(['0001_auth.sql', '0002_tasks.sql'], []);

    expect(pending).toStrictEqual(['0001_auth.sql', '0002_tasks.sql']);
  });

  it('returns nothing when every file is already applied', () => {
    expect.hasAssertions();

    const pending = getPendingMigrations(
      ['0001_auth.sql', '0002_tasks.sql'],
      ['0001_auth.sql', '0002_tasks.sql']
    );

    expect(pending).toStrictEqual([]);
  });

  it('returns only the files missing from the ledger', () => {
    expect.hasAssertions();

    const pending = getPendingMigrations(
      ['0001_auth.sql', '0002_tasks.sql', '0003_tags.sql'],
      ['0001_auth.sql']
    );

    expect(pending).toStrictEqual(['0002_tasks.sql', '0003_tags.sql']);
  });
});

describe(handlePendingMigrations, () => {
  it('creates the ledger and applies every pending file in its own transaction', async () => {
    expect.hasAssertions();

    const client = createFakeClient();
    const database = createFakePool({ client, applied: [] });

    const pending = await handlePendingMigrations({ database, migrationsDirectory });

    expect(pending).toStrictEqual(['0001_fixture.sql', '0002_second.sql']);
    expect(database.query).toHaveBeenCalledWith(
      expect.stringContaining('CREATE TABLE IF NOT EXISTS schema_migrations')
    );
    expect(client.queries).toStrictEqual([
      'BEGIN',
      expect.stringContaining('CREATE TABLE fixture_one'),
      expect.stringContaining('INSERT INTO schema_migrations'),
      'COMMIT',
      'BEGIN',
      expect.stringContaining('CREATE TABLE fixture_two'),
      expect.stringContaining('INSERT INTO schema_migrations'),
      'COMMIT',
    ]);
    expect(client.release).toHaveBeenCalledExactlyOnceWith();
  });

  it('applies nothing when the ledger already lists every file', async () => {
    expect.hasAssertions();

    const client = createFakeClient();
    const database = createFakePool({
      client,
      applied: ['0001_fixture.sql', '0002_second.sql'],
    });

    const pending = await handlePendingMigrations({ database, migrationsDirectory });

    expect(pending).toStrictEqual([]);
    expect(client.queries).toStrictEqual([]);
  });

  it('creates the migrations directory when it does not exist yet', async () => {
    expect.hasAssertions();

    const client = createFakeClient();
    const database = createFakePool({ client, applied: [] });
    const missingDirectory = fileURLToPath(new URL('../reports/never-created', import.meta.url));

    const pending = await handlePendingMigrations({
      database,
      migrationsDirectory: missingDirectory,
    });

    expect(pending).toStrictEqual([]);
  });
});
