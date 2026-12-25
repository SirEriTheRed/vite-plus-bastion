// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import type { Tag } from '@vite-bastion/contracts';

import { fetchEntityById } from './fetch-entity-by-id';

const TAGS_URL = `${import.meta.env.BASE_URL}tagsPlaceHolder.json`;

export async function fetchTag(tagId: number): Promise<Tag> {
  return fetchEntityById(TAGS_URL, tagId, 'tag');
}
