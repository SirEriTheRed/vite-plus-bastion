// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import type { Tag } from '@vite-bastion/contracts';

import { fetchEntityById } from './fetch-entity-by-id';

const TAGS_URL = `${import.meta.env.BASE_URL}api/tags`;

export async function fetchTag(tagId: number): Promise<Tag> {
  return fetchEntityById(TAGS_URL, tagId, 'tag');
}

// The whole list, for the task form's tag picker.
export async function fetchTags(): Promise<Tag[]> {
  const response = await fetch(TAGS_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch tags: ${String(response.status)}`);
  }

  return (await response.json()) as Tag[];
}
