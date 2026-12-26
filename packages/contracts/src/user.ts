// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { z } from 'zod';

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  avatar: z.string(),
});

export type User = z.infer<typeof userSchema>;
