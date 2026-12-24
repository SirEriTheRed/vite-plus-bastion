// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import { fromNodeHeaders } from 'better-auth/node';
import createFastify from 'fastify';
import type { Pool } from 'pg';

import { createAuth } from '../shared/infrastructure/auth.js';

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

  const auth = createAuth(options.database);

  // official fastify guide: bridge fetch-style handler <-> fastify request/reply
  fastify.route({
    method: ['GET', 'POST'],
    url: '/api/auth/*',
    async handler(request, reply) {
      const url = new URL(request.url, `http://${request.headers.host ?? 'localhost'}`);
      const headers = fromNodeHeaders(request.headers);

      const response = await auth.handler(
        new Request(url.toString(), {
          method: request.method,
          headers,
          ...(request.body ? { body: JSON.stringify(request.body) } : {}),
        })
      );

      reply.status(response.status);
      response.headers.forEach((value, key) => {
        reply.header(key, value);
      });
      return reply.send(response.body ? await response.text() : null);
    },
  });

  return fastify;
}
