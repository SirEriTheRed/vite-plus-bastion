/* eslint-disable vitest/no-hooks */
// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { afterEach, describe, expect, it, vi } from 'vitest';

import { createTask, fetchTasks } from '../services/tasks-api.service';

function createResponse(ok: boolean, body: unknown): Response {
  return {
    ok,
    status: ok ? 200 : 500,
    json: () => Promise.resolve(body),
  } as Response;
}

describe(fetchTasks, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the parsed tasks on success', async () => {
    expect.hasAssertions();

    const sampleTasks = [
      { id: 1, title: 'Hello', description: 'World', priorityId: 1, position: '000001000000000' },
    ];
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createResponse(true, sampleTasks)));

    await expect(fetchTasks()).resolves.toStrictEqual(sampleTasks);
  });

  it('throws on an unsuccessful response', async () => {
    expect.hasAssertions();

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createResponse(false, null)));

    await expect(fetchTasks()).rejects.toThrow('Failed to fetch tasks: 500');
  });
});

describe(createTask, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('posts the body and returns the created task', async () => {
    expect.hasAssertions();

    const createdTask = {
      id: 9,
      title: 'Hello',
      description: 'World',
      priorityId: 1,
      position: '000001000000000',
    };
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(createResponse(true, createdTask));
    vi.stubGlobal('fetch', fetchMock);
    const body = {
      columnId: 1,
      title: 'Hello',
      description: 'World',
      priorityId: 1,
      eventId: 'event-1',
    };

    await expect(createTask(body)).resolves.toStrictEqual(createdTask);

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('api/tasks'),
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('throws on an unsuccessful response', async () => {
    expect.hasAssertions();

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createResponse(false, null)));

    await expect(
      createTask({
        columnId: 1,
        title: 'Hello',
        description: 'World',
        priorityId: 1,
        eventId: 'event-1',
      })
    ).rejects.toThrow('Failed to create task: 500');
  });
});
