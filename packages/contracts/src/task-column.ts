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

export type TaskColumn = z.infer<typeof taskColumnSchema>;
