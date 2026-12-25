// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { z } from 'zod';

// One zod schema per shared entity: the schema validates at runtime (Fastify
// request bodies) and its inferred type is the compile-time contract, so the
// two can never drift apart.

export const userSchema = z.object({
  id: z.number(),
  name: z.string(),
  avatar: z.string(),
});

export type User = z.infer<typeof userSchema>;

export const tagSchema = z.object({
  id: z.number(),
  color: z.string(),
  label: z.string(),
});

export type Tag = z.infer<typeof tagSchema>;

export type Priority = Tag;

export const subTaskSchema = z.object({
  id: z.number(),
  text: z.string(),
  done: z.boolean(),
});

export type SubTask = z.infer<typeof subTaskSchema>;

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

export const taskColumnSchema = z.object({
  title: z.string(),
  tasks: taskSchema.array(),
});

export type TaskColumn = z.infer<typeof taskColumnSchema>;

export const projectSchema = z.object({
  id: z.number(),
  title: z.string(),
  columns: taskColumnSchema.array(),
});

export type Project = z.infer<typeof projectSchema>;
