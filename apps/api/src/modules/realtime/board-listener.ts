// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import type { FastifyBaseLogger } from 'fastify';
import type { Notification, Pool, PoolClient } from 'pg';

import { handleBoardEvent, handleBoardEventToAll } from './board-hub.js';

// must match the channel the migration 0003 triggers notify on
const BOARD_CHANNEL = 'board_changed';
const RECONNECT_BASE_DELAY_MS = 1000;
const RECONNECT_MAX_DELAY_MS = 15_000;

function parseProjectId(payload: string): number | null {
  try {
    const parsed: unknown = JSON.parse(payload);
    if (typeof parsed !== 'object' || parsed === null) {
      return null;
    }
    const project = (parsed as { project?: unknown }).project;
    return typeof project === 'number' ? project : null;
  } catch {
    return null;
  }
}

// The entity of a notification without a project: only tags are global, so
// this is what tells a project-less payload apart from malformed input.
function parseEntity(payload: string): string | null {
  try {
    const parsed: unknown = JSON.parse(payload);
    if (typeof parsed !== 'object' || parsed === null) {
      return null;
    }
    const entity = (parsed as { entity?: unknown }).entity;
    return typeof entity === 'string' ? entity : null;
  } catch {
    return null;
  }
}

// A dedicated pooled connection listens on BOARD_CHANNEL and forwards every
// notification to the connected clients of its project. Reconnects with
// exponential backoff so a database blip never silently kills live updates.
export function createBoardListener(
  database: Pool,
  logger: FastifyBaseLogger
): { ready: Promise<void>; stop: () => void } {
  let isStopped = false;
  let reconnectDelayMs = RECONNECT_BASE_DELAY_MS;
  let reconnectTimer: NodeJS.Timeout | undefined;
  let activeClient: PoolClient | undefined;
  let detachActiveClient: (() => void) | undefined;

  function scheduleReconnect(): void {
    if (isStopped || reconnectTimer) {
      return;
    }
    reconnectTimer = setTimeout(() => {
      reconnectTimer = undefined;
      void createBoardConnection();
    }, reconnectDelayMs);
    reconnectDelayMs = Math.min(reconnectDelayMs * 2, RECONNECT_MAX_DELAY_MS);
  }

  async function createBoardConnection(): Promise<void> {
    let client: PoolClient;
    try {
      client = await database.connect();
    } catch (error) {
      logger.error({ err: error }, 'board listener: could not connect to the database');
      scheduleReconnect();
      return;
    }

    if (isStopped) {
      client.release(true);
      return;
    }
    activeClient = client;

    let isDetached = false;
    function detach(shouldReconnect: boolean): void {
      if (isDetached) {
        return;
      }
      isDetached = true;
      client.off('error', onConnectionError);
      client.off('notification', onNotification);
      client.release(true);
      if (activeClient === client) {
        activeClient = undefined;
        detachActiveClient = undefined;
      }
      if (shouldReconnect) {
        scheduleReconnect();
      }
    }

    function onConnectionError(error: Error): void {
      logger.error({ err: error }, 'board listener: connection lost');
      detach(true);
    }

    function onNotification(notification: Notification): void {
      if (!notification.payload) {
        return;
      }
      const projectId = parseProjectId(notification.payload);
      if (projectId !== null) {
        handleBoardEvent(projectId, notification.payload);
      } else if (parseEntity(notification.payload) === 'tags') {
        handleBoardEventToAll(notification.payload);
      }
    }

    detachActiveClient = () => {
      detach(false);
    };
    client.on('error', onConnectionError);
    client.on('notification', onNotification);

    try {
      await client.query(`LISTEN ${BOARD_CHANNEL}`);
    } catch (error) {
      logger.error({ err: error }, 'board listener: LISTEN failed');
      detach(true);
      return;
    }

    reconnectDelayMs = RECONNECT_BASE_DELAY_MS;
  }

  const ready = createBoardConnection();

  return {
    ready,
    stop: () => {
      isStopped = true;
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = undefined;
      }
      detachActiveClient?.();
    },
  };
}
