// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import type { TaskColumn, TaskColumnCreate, TaskColumnRename } from '@vite-bastion/contracts';

const COLUMN_URL = `${import.meta.env.BASE_URL}api/project-columns`;

export interface ColumnMoveBody {
  projectId: number;
  afterId: number | null;
  eventId: string;
}

export async function updateProjectColumnPosition(
  columnId: number,
  body: ColumnMoveBody
): Promise<TaskColumn> {
  const response = await fetch(`${COLUMN_URL}/${String(columnId)}`, {
    method: 'PATCH',
    // eslint-disable-next-line @typescript-eslint/naming-convention -- HTTP header names are not camelCase
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Failed to update column: ${String(response.status)}`);
  }

  return (await response.json()) as TaskColumn;
}

export async function createProjectColumn(body: TaskColumnCreate): Promise<TaskColumn> {
  const response = await fetch(COLUMN_URL, {
    method: 'POST',
    // eslint-disable-next-line @typescript-eslint/naming-convention -- HTTP header names are not camelCase
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Failed to create column: ${String(response.status)}`);
  }

  return (await response.json()) as TaskColumn;
}

export async function renameProjectColumn(
  columnId: number,
  body: TaskColumnRename
): Promise<TaskColumn> {
  const response = await fetch(`${COLUMN_URL}/${String(columnId)}/content`, {
    method: 'PATCH',
    // eslint-disable-next-line @typescript-eslint/naming-convention -- HTTP header names are not camelCase
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Failed to rename column: ${String(response.status)}`);
  }

  return (await response.json()) as TaskColumn;
}

export async function deleteProjectColumn(columnId: number, eventId: string): Promise<void> {
  const response = await fetch(
    `${COLUMN_URL}/${String(columnId)}?event=${encodeURIComponent(eventId)}`,
    {
      method: 'DELETE',
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to delete column: ${String(response.status)}`);
  }
}
