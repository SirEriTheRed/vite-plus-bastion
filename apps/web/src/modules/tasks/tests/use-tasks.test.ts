/* eslint-disable vitest/no-hooks, vitest/require-mock-type-parameters */
// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useTasks } from '../composables/use-tasks';
import { fetchTasks } from '../services/tasks-api.service';

vi.mock(import('../services/tasks-api.service'), () => ({
  fetchTasks: vi.fn(),
}));

describe(useTasks, () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.mocked(fetchTasks).mockReset();
  });

  it('loads tasks through the store', async () => {
    expect.hasAssertions();

    const sampleTasks = [
      { id: 1, title: 'Hello', description: 'World', priorityId: 1, position: '000001000000000' },
    ];
    vi.mocked(fetchTasks).mockResolvedValue(sampleTasks);

    const { tasks, isLoading, getTasks } = useTasks();
    await getTasks();

    expect(tasks.value).toStrictEqual(sampleTasks);
    expect(isLoading.value).toBe(false);
  });

  it('clears the loading flag when the fetch fails', async () => {
    expect.hasAssertions();

    vi.mocked(fetchTasks).mockRejectedValue(new Error('network down'));

    const { tasks, isLoading, getTasks } = useTasks();

    await expect(getTasks()).rejects.toThrow('network down');

    expect(tasks.value).toStrictEqual([]);
    expect(isLoading.value).toBe(false);
  });
});
