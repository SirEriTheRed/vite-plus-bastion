// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import type { Task } from '@vite-bastion/contracts';

const TASKS_URL = `${import.meta.env.BASE_URL}tasksPlaceHolder.json`;

export async function fetchTasks(): Promise<Task[]> {
  const response = await fetch(TASKS_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch tasks: ${String(response.status)}`);
  }

  return (await response.json()) as Task[];
}
