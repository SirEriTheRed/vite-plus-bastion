// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { z } from 'zod';

export const subTaskSchema = z.object({
  id: z.number(),
  text: z.string(),
  done: z.boolean(),
});

export type SubTask = z.infer<typeof subTaskSchema>;
