// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { z } from 'zod';

import { taskColumnSchema } from './task-column.js';

export const projectSchema = z.object({
  id: z.number(),
  title: z.string(),
  columns: taskColumnSchema.array(),
});

export type Project = z.infer<typeof projectSchema>;
