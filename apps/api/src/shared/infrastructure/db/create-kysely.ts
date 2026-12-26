// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import { CamelCasePlugin, Kysely, PostgresDialect } from 'kysely';
import type { Pool } from 'pg';

import type { Database } from './database.js';

// One query builder over the pool better-auth and the migrations already
// share — no second connection. The plugin does the identifier translation;
// every query in the codebase can then be written in the contract's
// camelCase and still hit the snake_case columns.
export function createKysely(pool: Pool): Kysely<Database> {
  return new Kysely<Database>({
    dialect: new PostgresDialect({ pool }),
    plugins: [new CamelCasePlugin()],
  });
}
