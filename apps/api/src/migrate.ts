// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: EriTheRed aka Azelann Borde <azelann.borde@gmail.com>
//
// SPDX-License-Identifier: MIT

import { resolve } from 'node:path';

import { createDatabase } from './shared/infrastructure/create-database.js';
import { handlePendingMigrations } from './shared/infrastructure/migrate.js';

try {
  process.loadEnvFile();
} catch {
  // no .env in CI — the job env provides DATABASE_URL, checked below
}

const connectionString = process.env['DATABASE_URL'];

if (!connectionString) {
  throw new Error('DATABASE_URL is not set');
}
const database = createDatabase(connectionString);

const applied = await handlePendingMigrations({
  database,
  // module-relative: the api container runs dist/migrate.js from /app, a
  // cwd-relative path would silently resolve to an empty directory there
  migrationsDirectory: resolve(import.meta.dirname, '../migrations'),
});

console.log(applied.length === 0 ? 'nothing to apply' : `applied: ${applied.join(', ')}`);

await database.end();
