// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { z } from 'zod';

export const taskSchema = z.object({
  id: z.number(),
  title: z.string(),
  priorityId: z.number(),
  description: z.string(),
  position: z.string(),
  tagsIds: z.number().array().optional(),
  dueDate: z.string().optional(),
  messagesIds: z.number().array().optional(),
  subTasksIds: z.number().array().optional(),
  attributedUsersIds: z.string().array().optional(),
});

// 6.3 creation/update bodies. dueDate stays the wire format everywhere
// (YYYY-MM-DD), matching what buildTask formats out of the date column.
export const taskCreateSchema = z.object({
  columnId: z.number().int().positive(),
  title: z.string().trim().min(1).max(200),
  description: z.string().max(2000),
  priorityId: z.number().int().positive(),
  eventId: z.string().min(1).max(64),
  dueDate: z.iso.date().optional(),
  tagsIds: z.number().int().positive().array().optional(),
  attributedUsersIds: z.string().min(1).array().optional(),
});

export const taskUpdateSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().max(2000),
  priorityId: z.number().int().positive(),
  eventId: z.string().min(1).max(64),
  dueDate: z.iso.date().optional(),
  tagsIds: z.number().int().positive().array().optional(),
  attributedUsersIds: z.string().min(1).array().optional(),
});

export type Task = z.infer<typeof taskSchema>;
export type TaskCreate = z.infer<typeof taskCreateSchema>;
export type TaskUpdate = z.infer<typeof taskUpdateSchema>;
