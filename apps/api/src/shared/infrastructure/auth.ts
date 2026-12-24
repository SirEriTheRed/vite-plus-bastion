// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: EriTheRed aka Azelann Borde <azelann.borde@gmail.com>
//
// SPDX-License-Identifier: MIT

import { betterAuth } from 'better-auth';
import type { Pool } from 'pg';

import { createDatabase } from './create-database.js';

export const authConfig = {
  emailAndPassword: { enabled: true },
};

export function createAuth(database: Pool) {
  return betterAuth({ database, ...authConfig });
}

// CLI entry: better-auth's CLI wants an instance exported as `auth` or default.
// It introspects the live DATABASE_URL (read-only), the pool is never acquired
// at runtime — production uses createAuth with the shared app pool.
export const auth = betterAuth({
  database: createDatabase(process.env['DATABASE_URL'] ?? ''),
  ...authConfig,
});
