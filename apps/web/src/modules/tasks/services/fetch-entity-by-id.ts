// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import type { Tag } from '@vite-bastion/contracts';

export async function fetchEntityById(
  url: string,
  entityId: number,
  entityName: string
): Promise<Tag> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch ${entityName}: ${String(response.status)}`);
  }

  const entities = (await response.json()) as Tag[];
  const entity = entities.find((candidate) => candidate.id === entityId);

  if (!entity) {
    throw new Error(`${entityName} not found: ${String(entityId)}`);
  }

  return entity;
}
