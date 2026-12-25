// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { z } from 'zod';

export const taskSchema = z.object({
  id: z.number(),
  title: z.string(),
  priorityId: z.number(),
  description: z.string(),
  tagsIds: z.number().array().optional(),
  dueDate: z.string().optional(),
  messagesIds: z.number().array().optional(),
  subTasksIds: z.number().array().optional(),
  attributedUsersIds: z.number().array().optional(),
});

export type Task = z.infer<typeof taskSchema>;
