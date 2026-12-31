// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import type { PriorityTable } from './priority.js';
import type { ProjectColumnTable } from './project-column.js';
import type { ProjectMemberTable, ProjectTable } from './project.js';
import type { SubTaskTable } from './sub-task.js';
import type { TagTable } from './tag.js';
import type { TaskTable } from './task.js';
import type { UserTable } from './user.js';

// One key per SQL table, camelCase keys per column: the CamelCasePlugin in
// create-kysely.ts rewrites them to the snake_case names of the migrations (and
// the rows back), so this interface describes the stored shape without ever
// leaking snake_case into the code.
export interface Database {
  priorities: PriorityTable;
  projects: ProjectTable;
  projectColumns: ProjectColumnTable;
  projectMembers: ProjectMemberTable;
  subTasks: SubTaskTable;
  tags: TagTable;
  tasks: TaskTable;
  user: UserTable;
}
