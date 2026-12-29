// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import type { Task, TaskCreate, TaskUpdate } from '@vite-bastion/contracts';

const TASKS_URL = `${import.meta.env.BASE_URL}api/tasks`;

export async function fetchTasks(): Promise<Task[]> {
  const response = await fetch(TASKS_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch tasks: ${String(response.status)}`);
  }

  return (await response.json()) as Task[];
}

export interface TaskMoveBody {
  columnId: number;
  afterId: number | null;
  eventId: string;
}

export async function createTask(body: TaskCreate): Promise<Task> {
  const response = await fetch(TASKS_URL, {
    method: 'POST',
    // eslint-disable-next-line @typescript-eslint/naming-convention -- HTTP header names are not camelCase
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Failed to create task: ${String(response.status)}`);
  }

  return (await response.json()) as Task;
}

export async function updateTaskContent(taskId: number, body: TaskUpdate): Promise<Task> {
  const response = await fetch(`${TASKS_URL}/${String(taskId)}/content`, {
    method: 'PATCH',
    // eslint-disable-next-line @typescript-eslint/naming-convention -- HTTP header names are not camelCase
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Failed to update task: ${String(response.status)}`);
  }

  return (await response.json()) as Task;
}

export async function deleteTask(taskId: number, eventId: string): Promise<void> {
  const response = await fetch(
    `${TASKS_URL}/${String(taskId)}?event=${encodeURIComponent(eventId)}`,
    {
      method: 'DELETE',
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to delete task: ${String(response.status)}`);
  }
}

export async function updateTaskPosition(taskId: number, body: TaskMoveBody): Promise<Task> {
  const response = await fetch(`${TASKS_URL}/${String(taskId)}`, {
    method: 'PATCH',
    // eslint-disable-next-line @typescript-eslint/naming-convention -- HTTP header names are not camelCase
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Failed to update task: ${String(response.status)}`);
  }

  return (await response.json()) as Task;
}
