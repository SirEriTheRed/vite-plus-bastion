// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import type { Pool } from 'pg';
import pg from 'pg';

// connectionString may be undefined: pg then falls back to the PG* env vars /
// local socket instead of parsing a string (its config check is truthy-based)
export function createDatabase(connectionString: string | undefined): Pool {
  return new pg.Pool({ connectionString });
}
