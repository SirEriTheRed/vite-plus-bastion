// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import type { SubTask } from '@vite-bastion/contracts';

const SUB_TASKS_URL = `${import.meta.env.BASE_URL}subTasksPlaceHolder.json`;

export async function fetchSubTask(subTaskId: number): Promise<SubTask> {
  const response = await fetch(SUB_TASKS_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch subtask: ${String(response.status)}`);
  }

  const subTasks = (await response.json()) as SubTask[];
  const subTask = subTasks.find((candidate) => candidate.id === subTaskId);

  if (!subTask) {
    throw new Error(`subtask not found: ${String(subTaskId)}`);
  }

  return subTask;
}
