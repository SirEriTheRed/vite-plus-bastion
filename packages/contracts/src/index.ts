// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

// One zod schema per shared entity, one file per entity: the schema validates
// at runtime (Fastify request bodies) and its inferred type is the
// compile-time contract, so the two can never drift apart. This barrel
// re-exports everything — consumers only ever import from
// '@vite-bastion/contracts'.

export * from './project.js';
export * from './sub-task.js';
export * from './tag.js';
export * from './task-column.js';
export * from './task.js';
export * from './user.js';
