// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import type { Tag, TagCreate, TagUpdate } from '@vite-bastion/contracts';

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

export async function createTag(body: TagCreate): Promise<Tag> {
  const response = await fetch(TAGS_URL, {
    method: 'POST',
    // eslint-disable-next-line @typescript-eslint/naming-convention -- HTTP header names are not camelCase
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Failed to create tag: ${String(response.status)}`);
  }

  return (await response.json()) as Tag;
}

export async function updateTag(tagId: number, body: TagUpdate): Promise<Tag> {
  const response = await fetch(`${TAGS_URL}/${String(tagId)}/content`, {
    method: 'PATCH',
    // eslint-disable-next-line @typescript-eslint/naming-convention -- HTTP header names are not camelCase
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Failed to update tag: ${String(response.status)}`);
  }

  return (await response.json()) as Tag;
}

export async function deleteTag(tagId: number, eventId: string): Promise<void> {
  const response = await fetch(
    `${TAGS_URL}/${String(tagId)}?event=${encodeURIComponent(eventId)}`,
    {
      method: 'DELETE',
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to delete tag: ${String(response.status)}`);
  }
}
