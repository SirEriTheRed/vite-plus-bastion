/* eslint-disable vitest/no-hooks */
// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { afterEach, describe, expect, it, vi } from 'vitest';

import { createTag, deleteTag, fetchTag, fetchTags, updateTag } from '../services/tags-api.service';

function createResponse(ok: boolean, body: unknown): Response {
  return {
    ok,
    status: ok ? 200 : 500,
    json: () => Promise.resolve(body),
  } as Response;
}

describe(createTag, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('posts the body and returns the created tag', async () => {
    expect.hasAssertions();

    const createdTag = { id: 8, label: 'frontend', color: '#2563eb' };
    const fetchMock = vi
      .fn<(url: string, options?: RequestInit) => Promise<Response>>()
      .mockResolvedValue(createResponse(true, createdTag));
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      createTag({ label: 'frontend', color: '#2563eb', eventId: 'event-1' })
    ).resolves.toStrictEqual(createdTag);

    const [calledUrl, callOptions] = fetchMock.mock.calls[0] ?? [];

    expect(calledUrl?.endsWith('/api/tags')).toBe(true);
    expect(callOptions?.method).toBe('POST');
  });

  it('throws on an unsuccessful response', async () => {
    expect.hasAssertions();

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createResponse(false, null)));

    await expect(
      createTag({ label: 'frontend', color: '#2563eb', eventId: 'event-1' })
    ).rejects.toThrow('Failed to create tag: 500');
  });
});

describe(updateTag, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('patches the content and returns the updated tag', async () => {
    expect.hasAssertions();

    const updatedTag = { id: 4, label: 'backend', color: '#16a34a' };
    const fetchMock = vi
      .fn<(url: string, options?: RequestInit) => Promise<Response>>()
      .mockResolvedValue(createResponse(true, updatedTag));
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      updateTag(4, { label: 'backend', color: '#16a34a', eventId: 'event-1' })
    ).resolves.toStrictEqual(updatedTag);

    const [calledUrl, callOptions] = fetchMock.mock.calls[0] ?? [];

    expect(calledUrl?.endsWith('/api/tags/4/content')).toBe(true);
    expect(callOptions?.method).toBe('PATCH');
  });

  it('throws on an unsuccessful response', async () => {
    expect.hasAssertions();

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createResponse(false, null)));

    await expect(
      updateTag(4, { label: 'backend', color: '#16a34a', eventId: 'event-1' })
    ).rejects.toThrow('Failed to update tag: 500');
  });
});

describe(deleteTag, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('deletes the tag with the event on the query string', async () => {
    expect.hasAssertions();

    const fetchMock = vi
      .fn<(url: string, options?: RequestInit) => Promise<Response>>()
      .mockResolvedValue(createResponse(true, null));
    vi.stubGlobal('fetch', fetchMock);

    await expect(deleteTag(4, 'event-1')).resolves.toBeUndefined();

    const [calledUrl, callOptions] = fetchMock.mock.calls[0] ?? [];

    expect(calledUrl?.includes('/api/tags/4?event=event-1')).toBe(true);
    expect(callOptions?.method).toBe('DELETE');
  });

  it('throws on an unsuccessful response', async () => {
    expect.hasAssertions();

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createResponse(false, null)));

    await expect(deleteTag(4, 'event-1')).rejects.toThrow('Failed to delete tag: 500');
  });
});

describe(fetchTags, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the whole list', async () => {
    expect.hasAssertions();

    const list = [{ id: 1, label: 'frontend', color: '#2563eb' }];
    const fetchMock = vi
      .fn<(url: string) => Promise<Response>>()
      .mockResolvedValue(createResponse(true, list));
    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchTags()).resolves.toStrictEqual(list);
    expect(fetchMock.mock.calls[0]?.[0]?.endsWith('/api/tags')).toBe(true);
  });

  it('throws on an unsuccessful response', async () => {
    expect.hasAssertions();

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createResponse(false, null)));

    await expect(fetchTags()).rejects.toThrow('Failed to fetch tags: 500');
  });
});

describe(fetchTag, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('finds the tag in the list response', async () => {
    expect.hasAssertions();

    const tag = { id: 4, label: 'backend', color: '#16a34a' };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createResponse(true, [tag])));

    await expect(fetchTag(4)).resolves.toStrictEqual(tag);
  });

  it('throws when the tag is not in the list', async () => {
    expect.hasAssertions();

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createResponse(true, [])));

    await expect(fetchTag(9)).rejects.toThrow('tag not found: 9');
  });

  it('throws on an unsuccessful response', async () => {
    expect.hasAssertions();

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createResponse(false, null)));

    await expect(fetchTag(9)).rejects.toThrow('Failed to fetch tag: 500');
  });
});
