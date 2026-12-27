// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import type { FastifyInstance } from 'fastify';

import { addBoardClient } from './board-hub.js';

// 4000-4999 is the application-defined close code range
const INVALID_PROJECT_CODE = 4000;

export function addRealtimeRoutes(app: FastifyInstance): void {
  app.get('/api/ws', { websocket: true }, (socket, request) => {
    const query = request.query as { project?: string };
    const projectId = Number(query.project);
    if (!Number.isInteger(projectId) || projectId <= 0) {
      socket.close(INVALID_PROJECT_CODE, 'a numeric project query parameter is required');
      return;
    }
    addBoardClient(socket, projectId);
  });
}
