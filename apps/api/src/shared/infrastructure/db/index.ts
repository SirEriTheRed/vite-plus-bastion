// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

// One table interface per migration table, one file per table: these
// describe what is stored (SQL columns, constraints, identity columns),
// while what crosses the wire is the contracts package — the mapper in
// each module turns one into the other. This barrel re-exports everything,
// consumers only ever import from here.

export * from './create-kysely.js';
export * from './database.js';
export * from './priority.js';
export * from './project-column.js';
export * from './project.js';
export * from './sub-task.js';
export * from './tag.js';
export * from './task.js';
export * from './user.js';
