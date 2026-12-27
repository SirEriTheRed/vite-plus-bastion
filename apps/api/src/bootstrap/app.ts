// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import websocket from '@fastify/websocket';
import { fromNodeHeaders } from 'better-auth/node';
import createFastify from 'fastify';
import { validatorCompiler } from 'fastify-type-provider-zod';
import type { Pool } from 'pg';

import { addRealtimeRoutes } from '../modules/realtime/routes.js';
import { addTaskRoutes } from '../modules/tasks/routes.js';
import { createAuth, getSession } from '../shared/infrastructure/auth.js';

declare module 'fastify' {
  interface FastifyInstance {
    database: Pool;
    auth: ReturnType<typeof createAuth>;
  }
}

export function buildApp(options: { database: Pool }) {
  const fastify = createFastify({
    logger: true,
  });

  // request bodies declared with a zod schema from @vite-bastion/contracts
  // are validated by Fastify before the handler runs (step 5.3)
  fastify.setValidatorCompiler(validatorCompiler);

  // must be registered before any websocket route is added
  fastify.register(websocket);

  fastify.decorate('database', options.database);
  fastify.addHook('onClose', async () => {
    await options.database.end();
  });

  fastify.get('/api/health', () => ({ status: 'ok' }));

  const auth = createAuth(options.database);
  fastify.decorate('auth', auth);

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
      // Response.text() answers '' for body-less responses (302, 204), which
      // Fastify sends as an empty payload — same wire result as null
      return reply.send(await response.text());
    },
  });

  // test route for step 4.4: proves a session cookie is required
  fastify.get('/api/me', async (request, reply) => {
    const session = await getSession(request);
    if (!session) {
      return reply.code(401).send({ error: 'unauthorized' });
    }
    return { user: session.user };
  });

  addTaskRoutes(fastify);
  // in a register() so it runs after the websocket plugin has installed its
  // onRoute hook — a direct .get() at this point would miss the upgrade wrap
  fastify.register(addRealtimeRoutes);

  return fastify;
}
