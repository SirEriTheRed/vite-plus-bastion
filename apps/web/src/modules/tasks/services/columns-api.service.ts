// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import type { TaskColumn } from '../types/task.types';

const COLUMNS_URL = `${import.meta.env.BASE_URL}columnsPlaceHolder.json`;

export async function fetchColumns(): Promise<TaskColumn[]> {
  const response = await fetch(COLUMNS_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch columns: ${String(response.status)}`);
  }

  return (await response.json()) as TaskColumn[];
}
