// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { z } from 'zod';

import { taskSchema } from './task.js';

export const taskColumnSchema = z.object({
  title: z.string(),
  tasks: taskSchema.array(),
});

export type TaskColumn = z.infer<typeof taskColumnSchema>;
