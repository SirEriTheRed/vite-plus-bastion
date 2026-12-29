// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

// Payload of the board_changed notification (apps/api/migrations/0003_realtime.sql).
// `event` identifies the change once: the same id must never be applied twice.
export interface BoardChangeEvent {
  op: 'insert' | 'update' | 'delete';
  entity: string;
  id: number;
  // tags belong to no project, their notification carries a null one
  project: number | null;
  event: string;
  // the trigger's payload: position/columnId for moves, the row's content
  // fields for content edits — all optional, validated defensively below
  to?: {
    position: number | string;
    columnId?: number;
    title?: string;
    priorityId?: number;
    description?: string;
    dueDate?: string | null;
    tagsIds?: number[];
    attributedUsersIds?: string[];
  };
}

interface BoardSyncOptions {
  projectId: number;
  // Called after every successful (re)connect: notifications are not queued
  // server-side, so a full refetch is what closes the gap of a downtime.
  onReconnect: () => void;
  // Called once per unique event id, after the local moves have been applied.
  onEvent?: ((change: BoardChangeEvent) => void) | undefined;
}

const RECONNECT_BASE_DELAY_MS = 1000;
const RECONNECT_MAX_DELAY_MS = 15_000;
// Bounded so a long-lived tab cannot grow the set forever; ids older than
// this window are forgotten, which only matters if the server sends them
// again.
const MAX_REMEMBERED_EVENT_IDS = 200;

function parseBoardChange(data: unknown): BoardChangeEvent | undefined {
  if (typeof data !== 'string') {
    return undefined;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(data);
  } catch {
    return undefined;
  }
  if (typeof parsed !== 'object' || parsed === null) {
    return undefined;
  }
  const candidate = parsed as Partial<BoardChangeEvent>;
  if (
    typeof candidate.event !== 'string' ||
    (typeof candidate.project !== 'number' && candidate.project !== null) ||
    typeof candidate.id !== 'number' ||
    typeof candidate.entity !== 'string' ||
    (candidate.op !== 'insert' && candidate.op !== 'update' && candidate.op !== 'delete')
  ) {
    return undefined;
  }
  if (candidate.to !== undefined) {
    const to = candidate.to as { position?: unknown; columnId?: unknown } | null;
    if (
      typeof to !== 'object' ||
      to === null ||
      (typeof to.position !== 'number' && typeof to.position !== 'string') ||
      (to.columnId !== undefined && typeof to.columnId !== 'number')
    ) {
      return undefined;
    }
  }
  return candidate as BoardChangeEvent;
}

// eslint-disable-next-line verb/naming-convention
export function useBoardSync({ projectId, onReconnect, onEvent }: BoardSyncOptions): {
  close: () => void;
  // Marks an event id as already seen before its own PATCH response comes
  // back, so the server's echo of a local move is never applied twice.
  rememberEvent: (eventId: string) => void;
} {
  const url = new URL(`${import.meta.env.BASE_URL}api/ws`, window.location.origin);
  url.protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  url.searchParams.set('project', String(projectId));

  let activeSocket: WebSocket | undefined;
  let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
  let isStopped = false;
  let failedAttempts = 0;
  const rememberedEventIds = new Set<string>();

  function rememberEvent(eventId: string): void {
    rememberedEventIds.add(eventId);
    if (rememberedEventIds.size > MAX_REMEMBERED_EVENT_IDS) {
      for (const oldestEventId of rememberedEventIds.keys()) {
        rememberedEventIds.delete(oldestEventId);
        break;
      }
    }
  }

  function createSocket(): void {
    const socket = new WebSocket(url.toString());
    activeSocket = socket;

    socket.addEventListener('open', () => {
      failedAttempts = 0;
      onReconnect();
    });

    socket.addEventListener('message', (message) => {
      const change = parseBoardChange(message.data);
      if (!change) {
        return;
      }
      if (
        (change.project !== null && change.project !== projectId) ||
        rememberedEventIds.has(change.event)
      ) {
        return;
      }
      rememberEvent(change.event);
      onEvent?.(change);
    });

    socket.addEventListener('close', () => {
      if (isStopped) {
        return;
      }
      const delay = Math.min(RECONNECT_BASE_DELAY_MS * 2 ** failedAttempts, RECONNECT_MAX_DELAY_MS);
      failedAttempts += 1;
      reconnectTimer = setTimeout(createSocket, delay);
    });
  }

  createSocket();

  return {
    close: () => {
      isStopped = true;
      clearTimeout(reconnectTimer);
      activeSocket?.close();
    },
    rememberEvent,
  };
}
