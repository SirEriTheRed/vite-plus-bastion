// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: EriTheRed aka Azelann Borde <azelann.borde@gmail.com>
//
// SPDX-License-Identifier: MIT

import { buildApp } from './bootstrap/app.js';
import { createBoardListener } from './modules/realtime/board-listener.js';
import { createDatabase } from './shared/infrastructure/create-database.js';

try {
  process.loadEnvFile();
} catch {
  // no .env in the container — compose passes env_file instead; DATABASE_URL below still fails loudly
}

const connectionString = process.env['DATABASE_URL'];

if (!connectionString) {
  throw new Error('DATABASE_URL is not set');
}
const database = createDatabase(connectionString);

const app = buildApp({ database });

createBoardListener(database, app.log);

await app.listen({ port: 3000, host: '0.0.0.0' });
