// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import type { SubTask, Task } from '@vite-bastion/contracts';
import type { Selectable } from 'kysely';

import type { SubTaskTable, TaskTable } from '../../shared/infrastructure/db/index.js';

type TaskRow = Selectable<TaskTable>;
type SubTaskRow = Selectable<SubTaskTable>;

// Rows in, contract out. The CamelCasePlugin already aligned the keys, so
// only the calendar date and the optional keys need translating here — this
// file is the single seam between the stored shape and the wire shape.
export function buildTask(row: TaskRow, subTasksIds: number[]): Task {
  return {
    id: row.id,
    title: row.title,
    priorityId: row.priorityId,
    description: row.description,
    position: row.position,
    tagsIds: row.tagsIds,
    attributedUsersIds: row.attributedUsersIds,
    ...(row.dueDate ? { dueDate: formatCalendarDate(row.dueDate) } : {}),
    ...(subTasksIds.length > 0 ? { subTasksIds } : {}),
  };
}

export function buildSubTask(row: SubTaskRow): SubTask {
  return {
    id: row.id,
    text: row.text,
    done: row.done,
  };
}

export function buildSubTasksIds(rows: Pick<SubTaskRow, 'id' | 'taskId'>[]): Map<number, number[]> {
  const idsByTask = new Map<number, number[]>();
  for (const row of rows) {
    const taskIds = idsByTask.get(row.taskId);
    if (taskIds) {
      taskIds.push(row.id);
    } else {
      idsByTask.set(row.taskId, [row.id]);
    }
  }
  return idsByTask;
}

// pg reads a `date` column into a Date at local midnight; reading it back
// with local getters returns the same calendar date in every timezone.
function formatCalendarDate(value: Date): string {
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${String(value.getFullYear())}-${month}-${day}`;
}
