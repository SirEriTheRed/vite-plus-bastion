// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import type { Generated } from 'kysely';

export interface TaskTable {
  id: Generated<number>;
  columnId: number | null;
  priorityId: number;
  title: string;
  description: string;
  dueDate: Date | null;
  tagsIds: number[];
  attributedUsersIds: string[];
  position: number;
}
