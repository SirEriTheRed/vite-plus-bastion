// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import type { Generated } from 'kysely';

export interface PriorityTable {
  id: Generated<number>;
  label: string;
  color: string;
}
