// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import type { Pool } from 'pg';
import pg from 'pg';

export function createDatabase(connectionString: string): Pool {
  return new pg.Pool({ connectionString });
}
