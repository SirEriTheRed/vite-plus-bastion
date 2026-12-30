// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import type { WebSocket } from '@fastify/websocket';

const HEARTBEAT_INTERVAL_MS = 30_000;
// WebSocket.OPEN: ws only exposes the constant as a static, and we import the type only
const WEBSOCKET_STATE_OPEN = 1;

const projectRooms = new Map<number, Set<WebSocket>>();

function getRoom(projectId: number): Set<WebSocket> {
  let room = projectRooms.get(projectId);
  if (!room) {
    room = new Set();
    projectRooms.set(projectId, room);
  }
  return room;
}

export function addBoardClient(socket: WebSocket, projectId: number): void {
  const room = getRoom(projectId);
  room.add(socket);

  let isAlive = true;
  socket.on('pong', () => {
    isAlive = true;
  });

  const heartbeat = setInterval(() => {
    if (!isAlive || socket.readyState !== WEBSOCKET_STATE_OPEN) {
      socket.terminate();
      return;
    }
    isAlive = false;
    socket.ping();
  }, HEARTBEAT_INTERVAL_MS);

  socket.on('close', () => {
    clearInterval(heartbeat);
    room.delete(socket);
    if (room.size === 0) {
      projectRooms.delete(projectId);
    }
  });
}

export function handleBoardEvent(projectId: number, payload: string): void {
  const room = projectRooms.get(projectId);
  if (!room) {
    return;
  }
  for (const client of room) {
    // send() on a closed socket emits 'error' instead of failing silently
    if (client.readyState === WEBSOCKET_STATE_OPEN) {
      client.send(payload);
    }
  }
}

// Global changes (tags) belong to no project room: every board hears them.
export function handleBoardEventToAll(payload: string): void {
  for (const projectId of projectRooms.keys()) {
    handleBoardEvent(projectId, payload);
  }
}
