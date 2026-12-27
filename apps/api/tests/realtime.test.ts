// SPDX-FileCopyrightText: 2026 EriTheRed aka Azelann Borde <azelann.borde@gmail.com>
//
// SPDX-License-Identifier: MIT

import { randomUUID } from 'node:crypto';

import type { FastifyInstance } from 'fastify';
import { describe, expect, it, vi } from 'vitest';

import { buildApp } from '../src/bootstrap/app.js';
import { createBoardListener } from '../src/modules/realtime/board-listener.js';
import { createDatabase } from '../src/shared/infrastructure/create-database.js';

try {
  process.loadEnvFile();
} catch {
  // no .env (CI provides DATABASE_URL itself from step 4.5 on)
}

const databaseUrl = process.env['DATABASE_URL'];

interface RealtimeFixture {
  app: FastifyInstance;
  close: () => Promise<void>;
}

async function createRealtimeFixture(): Promise<RealtimeFixture> {
  const app = buildApp({ database: createDatabase(databaseUrl) });
  const listener = createBoardListener(app.database, app.log);
  await listener.ready;
  await app.ready();
  return {
    app,
    close: async () => {
      listener.stop();
      await app.close();
    },
  };
}

async function notifyBoardChange(
  app: FastifyInstance,
  projectId: number,
  event: string
): Promise<void> {
  const payload = JSON.stringify({
    op: 'insert',
    entity: 'tasks',
    id: 1,
    project: projectId,
    event,
    to: { id: 1 },
  });
  await app.database.query('select pg_notify($1, $2)', ['board_changed', payload]);
}

async function waitUntil(condition: () => boolean): Promise<void> {
  const deadline = Date.now() + 5000;
  while (!condition()) {
    if (Date.now() > deadline) {
      throw new Error('timed out waiting for a board event');
    }
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

function readMessageText(data: Buffer | ArrayBuffer | Buffer[]): string {
  if (Array.isArray(data)) {
    return Buffer.concat(data).toString();
  }
  if (data instanceof ArrayBuffer) {
    return Buffer.from(data).toString();
  }
  return data.toString();
}

// onInit attaches the close listener before the upgrade handshake, so a server
// that closes immediately cannot slip the event past us
function injectClosedSocket(app: FastifyInstance, path: string): Promise<number> {
  return new Promise<number>((resolve, reject) => {
    void app
      .injectWS(
        path,
        {},
        {
          onInit: (socket) => {
            socket.on('close', (code: number) => {
              resolve(code);
            });
          },
        }
      )
      .catch(reject);
  });
}

describe.skipIf(databaseUrl === undefined)('board websocket', () => {
  it('closes connections that do not name a project', async () => {
    expect.hasAssertions();

    const fixture = await createRealtimeFixture();
    const closeCodes = await Promise.all([
      injectClosedSocket(fixture.app, '/api/ws'),
      injectClosedSocket(fixture.app, '/api/ws?project=not-a-number'),
    ]);

    expect(closeCodes).toStrictEqual([4000, 4000]);

    await fixture.close();
  });

  it('forwards board changes to the clients of the matching project only', async () => {
    expect.hasAssertions();

    const fixture = await createRealtimeFixture();
    const app = fixture.app;
    const firstSocket = await app.injectWS('/api/ws?project=900001');
    const secondSocket = await app.injectWS('/api/ws?project=900002');
    const firstReceived: string[] = [];
    const secondReceived: string[] = [];
    firstSocket.on('message', (data) => {
      firstReceived.push(readMessageText(data));
    });
    secondSocket.on('message', (data) => {
      secondReceived.push(readMessageText(data));
    });

    // payloads the listener must ignore, ahead of the real events
    await app.database.query("select pg_notify('board_changed', 'not json')");
    await app.database.query("select pg_notify('board_changed', NULL)");
    await app.database.query("select pg_notify('board_changed', $1)", ['{"entity":"tasks"}']);

    // second project first: if routing leaked, the first socket would already
    // carry this event when its own arrives below
    const secondEvent = randomUUID();
    await notifyBoardChange(app, 900002, secondEvent);
    await waitUntil(() => secondReceived.some((message) => message.includes(secondEvent)));

    const firstEvent = randomUUID();
    await notifyBoardChange(app, 900001, firstEvent);
    await waitUntil(() => firstReceived.some((message) => message.includes(firstEvent)));

    expect(firstReceived).toHaveLength(1);
    expect(firstReceived[0]).toContain(firstEvent);
    expect(secondReceived).toHaveLength(1);

    await fixture.close();
  });

  it('keeps reconnecting while the database is unreachable', async () => {
    expect.hasAssertions();

    const fixture = await createRealtimeFixture();
    const unreachableDatabase = createDatabase('postgres://127.0.0.1:1/unreachable');
    const connect = vi
      .spyOn(unreachableDatabase, 'connect')
      .mockRejectedValue(new Error('connection refused'));
    const listener = createBoardListener(unreachableDatabase, fixture.app.log);

    await listener.ready;
    // the retry timer fires once per second until the backoff caps
    await vi.waitFor(
      () => {
        expect(connect.mock.calls.length).toBeGreaterThan(1);
      },
      { timeout: 4000 }
    );

    listener.stop();
    await unreachableDatabase.end();
    await fixture.close();
  });
});
