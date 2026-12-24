// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: EriTheRed aka Azelann Borde <azelann.borde@gmail.com>
//
// SPDX-License-Identifier: MIT

import { mkdir, readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

import type { Pool } from 'pg';

export function getPendingMigrations(
  availableFilenames: string[],
  appliedFilenames: string[]
): string[] {
  const applied = new Set(appliedFilenames);
  return availableFilenames.filter((filename) => !applied.has(filename));
}

export async function handlePendingMigrations(options: {
  database: Pool;
  migrationsDirectory: string;
}): Promise<string[]> {
  await options.database.query(
    `CREATE TABLE IF NOT EXISTS schema_migrations (
      filename text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )`
  );

  // NNNN_name.sql is zero-padded, so lexicographic order is numeric order
  // the directory does not exist until the first migration file arrives (step 4.3)
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- fixed internal path, not user input
  await mkdir(options.migrationsDirectory, { recursive: true });
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- fixed internal path, not user input
  const available = (await readdir(options.migrationsDirectory))
    .filter((filename) => filename.endsWith('.sql'))
    .sort();
  const applied = await options.database.query<{ filename: string }>(
    'SELECT filename FROM schema_migrations'
  );
  const pending = getPendingMigrations(
    available,
    applied.rows.map((row) => row.filename)
  );

  const client = await options.database.connect();
  try {
    for (const filename of pending) {
      // eslint-disable-next-line security/detect-non-literal-fs-filename -- filename comes from readdir above, not user input
      const sql = await readFile(join(options.migrationsDirectory, filename), 'utf8');
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (filename) VALUES ($1)', [filename]);
      await client.query('COMMIT');
    }
  } finally {
    client.release();
  }

  return pending;
}
