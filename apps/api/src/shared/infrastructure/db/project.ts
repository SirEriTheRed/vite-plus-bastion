// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import type { Generated } from 'kysely';

export interface ProjectTable {
  id: Generated<number>;
  title: string;
}

export interface ProjectMemberTable {
  projectId: number;
  userId: string;
}
