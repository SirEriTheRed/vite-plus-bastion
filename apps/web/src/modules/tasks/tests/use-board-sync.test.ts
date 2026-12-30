// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { describe, expect, it, vi } from 'vitest';

import { useBoardSync } from '../composables/use-board-sync';
import type { BoardChangeEvent } from '../composables/use-board-sync';

// Minimal WebSocket stand-in: the real one would dial a server that does not
// exist in the test environment, and its timing would not be controllable.
class FakeWebSocket {
  static instances: FakeWebSocket[] = [];

  readonly url: string;
  readonly listeners = new Map<string, ((event: unknown) => void)[]>();

  constructor(url: string) {
    this.url = url;
    FakeWebSocket.instances.push(this);
  }

  addEventListener(type: string, listener: (event: unknown) => void): void {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener]);
  }

  dispatch(type: string, event: unknown = {}): void {
    for (const listener of this.listeners.get(type) ?? []) {
      listener(event);
    }
  }

  close(): void {
    this.dispatch('close');
  }
}

function getLatestSocket(): FakeWebSocket {
  const socket = FakeWebSocket.instances.at(-1);
  if (!socket) {
    throw new Error('no WebSocket was created');
  }
  return socket;
}

function buildBoardEvent(overrides: Partial<BoardChangeEvent>): string {
  return JSON.stringify({
    op: 'update',
    entity: 'tasks',
    id: 5,
    project: 7,
    event: 'evt-1',
    ...overrides,
  });
}

function createSync(onReconnect: () => void, onEvent?: (change: BoardChangeEvent) => void) {
  FakeWebSocket.instances = [];
  vi.stubGlobal('WebSocket', FakeWebSocket);
  return useBoardSync({ projectId: 7, onReconnect, onEvent });
}

describe(useBoardSync, () => {
  it('connects to the board socket and reloads the board on open', () => {
    expect.hasAssertions();

    const onReconnect = vi.fn<() => void>();
    const sync = createSync(onReconnect);

    expect(getLatestSocket().url).toContain('api/ws?project=7');
    expect(getLatestSocket().url.startsWith('ws')).toBe(true);

    getLatestSocket().dispatch('open');

    expect(onReconnect).toHaveBeenCalledTimes(1);

    sync.close();
    vi.unstubAllGlobals();
  });

  it('ignores malformed notifications', () => {
    expect.hasAssertions();

    const onEvent = vi.fn<(change: BoardChangeEvent) => void>();
    const sync = createSync(() => undefined, onEvent);
    const socket = getLatestSocket();
    const invalidPayloads = [
      'not json',
      '"just a string"',
      'null',
      JSON.stringify({ project: 7, id: 1, entity: 'tasks', op: 'update' }),
      buildBoardEvent({ event: 1 as unknown as string }),
      buildBoardEvent({ project: '7' as unknown as number }),
      buildBoardEvent({ id: '5' as unknown as number }),
      buildBoardEvent({ entity: 42 as unknown as string }),
      buildBoardEvent({ op: 'move' as unknown as 'update' }),
      buildBoardEvent({ to: 'oops' as unknown as NonNullable<BoardChangeEvent['to']> }),
      buildBoardEvent({
        to: { position: {} } as unknown as NonNullable<BoardChangeEvent['to']>,
      }),
    ];
    for (const payload of invalidPayloads) {
      socket.dispatch('message', { data: payload });
    }
    socket.dispatch('message', { data: new Blob(['binary frame']) });

    expect(onEvent).not.toHaveBeenCalled();

    sync.close();
    vi.unstubAllGlobals();
  });

  it('delivers each unique event exactly once', () => {
    expect.hasAssertions();

    const onEvent = vi.fn<(change: BoardChangeEvent) => void>();
    const sync = createSync(() => undefined, onEvent);
    const socket = getLatestSocket();
    const firstPayload = buildBoardEvent({ event: 'evt-1' });

    socket.dispatch('message', { data: firstPayload });
    socket.dispatch('message', { data: firstPayload });
    socket.dispatch('message', { data: buildBoardEvent({ event: 'evt-2', id: 6, op: 'insert' }) });

    expect(onEvent).toHaveBeenCalledTimes(2);
    expect(onEvent).toHaveBeenNthCalledWith(1, expect.objectContaining({ event: 'evt-1', id: 5 }));
    expect(onEvent).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ event: 'evt-2', op: 'insert' })
    );

    sync.close();
    vi.unstubAllGlobals();
  });

  it('drops the echo of an event the sender already remembered', () => {
    expect.hasAssertions();

    const onEvent = vi.fn<(change: BoardChangeEvent) => void>();
    const sync = createSync(() => undefined, onEvent);

    sync.rememberEvent('evt-local');
    getLatestSocket().dispatch('message', { data: buildBoardEvent({ event: 'evt-local' }) });

    expect(onEvent).not.toHaveBeenCalled();

    sync.close();
    vi.unstubAllGlobals();
  });

  it('ignores notifications addressed to another project', () => {
    expect.hasAssertions();

    const onEvent = vi.fn<(change: BoardChangeEvent) => void>();
    const sync = createSync(() => undefined, onEvent);

    getLatestSocket().dispatch('message', { data: buildBoardEvent({ project: 8 }) });

    expect(onEvent).not.toHaveBeenCalled();

    sync.close();
    vi.unstubAllGlobals();
  });

  // tags are global: their notification carries no project and every board
  // must apply it
  it('delivers notifications without a project', () => {
    expect.hasAssertions();

    const onEvent = vi.fn<(change: BoardChangeEvent) => void>();
    const sync = createSync(() => undefined, onEvent);

    getLatestSocket().dispatch('message', { data: buildBoardEvent({ project: null }) });

    expect(onEvent).toHaveBeenCalledTimes(1);
    expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({ project: null }));

    sync.close();
    vi.unstubAllGlobals();
  });

  it('forgets old event ids once the memory cap is reached', () => {
    expect.hasAssertions();

    const onEvent = vi.fn<(change: BoardChangeEvent) => void>();
    const sync = createSync(() => undefined, onEvent);
    const socket = getLatestSocket();

    for (let index = 0; index < 201; index += 1) {
      socket.dispatch('message', { data: buildBoardEvent({ event: `evt-${index}` }) });
    }

    expect(onEvent).toHaveBeenCalledTimes(201);

    // evt-0 fell out of the 200-id window, evt-50 is still remembered
    socket.dispatch('message', { data: buildBoardEvent({ event: 'evt-0' }) });
    socket.dispatch('message', { data: buildBoardEvent({ event: 'evt-50' }) });

    expect(onEvent).toHaveBeenCalledTimes(202);

    sync.close();
    vi.unstubAllGlobals();
  });

  it('reconnects with exponential backoff capped at 15 seconds', () => {
    expect.hasAssertions();

    vi.useFakeTimers();
    const onReconnect = vi.fn<() => void>();
    const sync = createSync(onReconnect);

    // the socket never opens: 1s, 2s, 4s, 8s, then the 15s cap twice
    const expectedDelays = [1000, 2000, 4000, 8000, 15_000, 15_000];
    for (const delay of expectedDelays) {
      getLatestSocket().dispatch('close');
      vi.advanceTimersByTime(delay - 1);
      const countBefore = FakeWebSocket.instances.length;
      vi.advanceTimersByTime(1);
      if (FakeWebSocket.instances.length !== countBefore + 1) {
        throw new Error(`reconnect did not fire after exactly ${delay}ms`);
      }
    }

    expect(FakeWebSocket.instances).toHaveLength(expectedDelays.length + 1);

    // a successful open resets the backoff to its base delay
    getLatestSocket().dispatch('open');

    expect(onReconnect).toHaveBeenCalledTimes(1);

    getLatestSocket().dispatch('close');
    vi.advanceTimersByTime(999);

    expect(FakeWebSocket.instances).toHaveLength(expectedDelays.length + 1);

    vi.advanceTimersByTime(1);

    expect(FakeWebSocket.instances).toHaveLength(expectedDelays.length + 2);

    sync.close();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('stops reconnecting once closed', () => {
    expect.hasAssertions();

    vi.useFakeTimers();
    const sync = createSync(() => undefined);

    // close() while a reconnect is pending cancels the timer too
    getLatestSocket().dispatch('close');
    sync.close();
    vi.advanceTimersByTime(60_000);

    expect(FakeWebSocket.instances).toHaveLength(1);

    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
});
