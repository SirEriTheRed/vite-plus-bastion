/* eslint-disable vitest/no-hooks */
// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  addProjectMember,
  createProject,
  fetchProjectById,
  fetchProjects,
  removeProjectMember,
} from '../services/projects-api.service';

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

describe(fetchProjects, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns every project', async () => {
    expect.hasAssertions();

    const sampleProjects = [
      { id: 1, title: 'First', columns: [], members: [] },
      { id: 2, title: 'Second', columns: [], members: [] },
    ];
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createResponse(true, sampleProjects)));

    await expect(fetchProjects()).resolves.toStrictEqual(sampleProjects);
  });

  it('throws on an unsuccessful response', async () => {
    expect.hasAssertions();

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createResponse(false, null)));

    await expect(fetchProjects()).rejects.toThrow('Failed to fetch projects: 500');
  });
});

describe(createProject, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('posts the title and returns the created project', async () => {
    expect.hasAssertions();

    const created = { id: 3, title: 'Fresh board', columns: [], members: [] };
    const fetchMock = vi
      .fn<() => Promise<Response>>()
      .mockResolvedValue(createResponse(true, created));
    vi.stubGlobal('fetch', fetchMock);

    await expect(createProject('Fresh board')).resolves.toStrictEqual(created);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('throws on an unsuccessful response', async () => {
    expect.hasAssertions();

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createResponse(false, null)));

    await expect(createProject('Nope')).rejects.toThrow('Failed to create project: 500');
  });
});

describe(addProjectMember, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('posts the member and returns the updated members', async () => {
    expect.hasAssertions();

    const members = [{ id: 'u1', name: 'Ada', avatar: '' }];
    const fetchMock = vi
      .fn<() => Promise<Response>>()
      .mockResolvedValue(createResponse(true, members));
    vi.stubGlobal('fetch', fetchMock);

    await expect(addProjectMember(7, 'u1')).resolves.toStrictEqual(members);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects/7/members',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ userId: 'u1' }) })
    );
  });

  it('throws when the server refuses', async () => {
    expect.hasAssertions();

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createResponse(false, null)));

    await expect(addProjectMember(7, 'ghost')).rejects.toThrow('Failed to add member: 500');
  });
});

describe(removeProjectMember, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('deletes the member and returns the remaining members', async () => {
    expect.hasAssertions();

    const members = [{ id: 'u2', name: 'Bob', avatar: '' }];
    const fetchMock = vi
      .fn<() => Promise<Response>>()
      .mockResolvedValue(createResponse(true, members));
    vi.stubGlobal('fetch', fetchMock);

    await expect(removeProjectMember(7, 'u1')).resolves.toStrictEqual(members);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects/7/members/u1',
      expect.objectContaining({ method: 'DELETE' })
    );
  });

  it('throws when the server refuses', async () => {
    expect.hasAssertions();

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(createResponse(false, null)));

    await expect(removeProjectMember(7, 'u1')).rejects.toThrow('Failed to remove member: 500');
  });
});
