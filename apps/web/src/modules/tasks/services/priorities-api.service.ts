// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import type { Priority } from '@vite-bastion/contracts';

const PRIORITIES_URL = `${import.meta.env.BASE_URL}api/priorities`;

// The whole list, for the task form's priority picker.
export async function fetchPriorities(): Promise<Priority[]> {
  const response = await fetch(PRIORITIES_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch priorities: ${String(response.status)}`);
  }

  return (await response.json()) as Priority[];
}
