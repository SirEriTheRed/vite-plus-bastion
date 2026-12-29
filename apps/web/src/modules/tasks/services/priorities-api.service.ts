// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import type { Priority, Tag } from '@vite-bastion/contracts';

import { fetchEntityById } from './fetch-entity-by-id';

const PRIORITIES_URL = `${import.meta.env.BASE_URL}api/priorities`;

export async function fetchPriority(priorityId: number): Promise<Tag> {
  return fetchEntityById(PRIORITIES_URL, priorityId, 'priority');
}

// The whole list, for the task form's priority picker.
export async function fetchPriorities(): Promise<Priority[]> {
  const response = await fetch(PRIORITIES_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch priorities: ${String(response.status)}`);
  }

  return (await response.json()) as Priority[];
}
