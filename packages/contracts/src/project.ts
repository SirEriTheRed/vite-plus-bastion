// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { z } from 'zod';

import { taskColumnSchema } from './task-column.js';
import { userSchema } from './user.js';

export const projectSchema = z.object({
  id: z.number(),
  title: z.string(),
  columns: taskColumnSchema.array(),
  members: userSchema.array(),
});

export type Project = z.infer<typeof projectSchema>;

export const projectCreateSchema = z.object({
  title: z.string().min(1),
});

export type ProjectCreate = z.infer<typeof projectCreateSchema>;

export const projectMemberCreateSchema = z.object({
  // looked up server-side: the wire format of a member never carries email
  email: z.string().min(1),
});

export type ProjectMemberCreate = z.infer<typeof projectMemberCreateSchema>;
