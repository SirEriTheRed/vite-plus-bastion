// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import type { Generated } from 'kysely';

export interface SubTaskTable {
  id: Generated<number>;
  taskId: number;
  text: string;
  done: boolean;
}
