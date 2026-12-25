// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import type { Tag } from '@vite-bastion/contracts';

import { fetchEntityById } from './fetch-entity-by-id';

const PRIORITIES_URL = `${import.meta.env.BASE_URL}prioritiesPlaceHolder.json`;

export async function fetchPriority(priorityId: number): Promise<Tag> {
  return fetchEntityById(PRIORITIES_URL, priorityId, 'priority');
}
