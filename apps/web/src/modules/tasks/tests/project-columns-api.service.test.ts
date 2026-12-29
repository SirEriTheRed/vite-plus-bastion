/* eslint-disable vitest/no-hooks */
// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  createProjectColumn,
  deleteProjectColumn,
  renameProjectColumn,
} from '../services/project-columns-api.service';

function createResponse(ok: boolean, body: unknown): Response {
  return {
    ok,
    status: ok ? 200 : 500,
    json: () => Promise.resolve(body),
  } as Response;
}

describe(createProjectColumn, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('posts the body and returns the created column', async () => {
    expect.hasAssertions();

    const createdColumn = { id: 8, title: 'Nouvelle colonne', position: 5, tasks: [] };
    const fetchMock = vi
      .fn<(url: string, options?: RequestInit) => Promise<Response>>()
      .mockResolvedValue(createResponse(true, createdColumn));
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      createProjectColumn({ projectId: 1, title: 'Nouvelle colonne', eventId: 'event-1' })
    ).resolves.toStrictEqual(createdColumn);

    const [calledUrl, callOptions] = fetchMock.mock.calls[0] ?? [];

    expect(calledUrl?.endsWith('/api/project-columns')).toBe(true);
    expect(callOptions?.method).toBe('POST');
  });

  it('throws on an unsuccessful response', async () => {
    expect.hasAssertions();

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createResponse(false, null)));

    await expect(
      createProjectColumn({ projectId: 1, title: 'x', eventId: 'event-1' })
    ).rejects.toThrow('Failed to create column: 500');
  });
});

describe(renameProjectColumn, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('patches the title and returns the renamed column', async () => {
    expect.hasAssertions();

    const renamedColumn = { id: 4, title: 'Renamed', position: 1, tasks: [] };
    const fetchMock = vi
      .fn<(url: string, options?: RequestInit) => Promise<Response>>()
      .mockResolvedValue(createResponse(true, renamedColumn));
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      renameProjectColumn(4, { title: 'Renamed', eventId: 'event-1' })
    ).resolves.toStrictEqual(renamedColumn);

    const [calledUrl, callOptions] = fetchMock.mock.calls[0] ?? [];

    expect(calledUrl?.endsWith('/api/project-columns/4/content')).toBe(true);
    expect(callOptions?.method).toBe('PATCH');
  });

  it('throws on an unsuccessful response', async () => {
    expect.hasAssertions();

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createResponse(false, null)));

    await expect(renameProjectColumn(4, { title: 'x', eventId: 'event-1' })).rejects.toThrow(
      'Failed to rename column: 500'
    );
  });
});

describe(deleteProjectColumn, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('deletes and resolves on success', async () => {
    expect.hasAssertions();

    const fetchMock = vi
      .fn<(url: string, options?: RequestInit) => Promise<Response>>()
      .mockResolvedValue(createResponse(true, null));
    vi.stubGlobal('fetch', fetchMock);

    await expect(deleteProjectColumn(4, 'event-1')).resolves.toBeUndefined();

    const [calledUrl, callOptions] = fetchMock.mock.calls[0] ?? [];

    expect(calledUrl?.endsWith('/api/project-columns/4?event=event-1')).toBe(true);
    expect(callOptions?.method).toBe('DELETE');
  });

  it('throws on an unsuccessful response', async () => {
    expect.hasAssertions();

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createResponse(false, null)));

    await expect(deleteProjectColumn(4, 'event-1')).rejects.toThrow('Failed to delete column: 500');
  });
});
