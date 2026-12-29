// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { z } from 'zod';

import { taskSchema } from './task.js';

export const taskColumnSchema = z.object({
  id: z.number(),
  title: z.string(),
  position: z.number(),
  tasks: taskSchema.array(),
});

// 6.3 column creation/rename bodies, mirroring the task ones.
export const taskColumnCreateSchema = z.object({
  projectId: z.number().int().positive(),
  title: z.string().trim().min(1).max(200),
  eventId: z.string().min(1).max(64),
});

export const taskColumnRenameSchema = z.object({
  title: z.string().trim().min(1).max(200),
  eventId: z.string().min(1).max(64),
});

export type TaskColumn = z.infer<typeof taskColumnSchema>;
export type TaskColumnCreate = z.infer<typeof taskColumnCreateSchema>;
export type TaskColumnRename = z.infer<typeof taskColumnRenameSchema>;
