/* eslint-disable vitest/no-hooks */
// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { afterEach, describe, expect, it, vi } from 'vitest';

import { fetchProjectById } from '../services/projects-api.service';

function createResponse(ok: boolean, body: unknown): Response {
  return {
    ok,
    status: ok ? 200 : 500,
    json: () => Promise.resolve(body),
  } as Response;
}

describe(fetchProjectById, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the project matching the id', async () => {
    expect.hasAssertions();

    const sampleProjects = [
      { id: 1, title: 'First', columns: [] },
      { id: 2, title: 'Second', columns: [] },
    ];
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createResponse(true, sampleProjects)));

    await expect(fetchProjectById(2)).resolves.toStrictEqual(sampleProjects[1]);
  });

  it('throws when no project matches the id', async () => {
    expect.hasAssertions();

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createResponse(true, [])));

    await expect(fetchProjectById(1)).rejects.toThrow('project not found: 1');
  });

  it('throws on an unsuccessful response', async () => {
    expect.hasAssertions();

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createResponse(false, null)));

    await expect(fetchProjectById(1)).rejects.toThrow('Failed to fetch projects: 500');
  });
});
