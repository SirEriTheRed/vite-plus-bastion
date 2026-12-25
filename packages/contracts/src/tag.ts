// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { z } from 'zod';

export const tagSchema = z.object({
  id: z.number(),
  color: z.string(),
  label: z.string(),
});

export type Tag = z.infer<typeof tagSchema>;

export type Priority = Tag;
