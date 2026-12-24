// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: EriTheRed aka Azelann Borde <azelann.borde@gmail.com>
//
// SPDX-License-Identifier: MIT

import { buildApp } from './bootstrap/app.js';
import { createDatabase } from './shared/infrastructure/create-database.js';

try {
  process.loadEnvFile();
} catch {
  throw new Error('.env could not be found');
}

const connectionString = process.env['DATABASE_URL'];

if (!connectionString) {
  throw new Error('DATABASE_URL is not set');
}
const database = createDatabase(connectionString);

const app = buildApp({ database });

await app.listen({ port: 3000 });
