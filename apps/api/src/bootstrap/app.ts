// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import createFastify from 'fastify';
import type { Pool } from 'pg';

declare module 'fastify' {
  interface FastifyInstance {
    database: Pool;
  }
}

export function buildApp(options: { database: Pool }) {
  const fastify = createFastify({
    logger: true,
  });

  fastify.decorate('database', options.database);
  fastify.addHook('onClose', async () => {
    await options.database.end();
  });

  fastify.get('/api/health', () => ({ status: 'ok' }));

  return fastify;
}
