// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import type { TaskColumn } from '@vite-bastion/contracts';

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
