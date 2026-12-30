// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { z } from 'zod';

export const tagSchema = z.object({
  id: z.number(),
  color: z.string(),
  label: z.string(),
});

// The web's tag editor cycles a fixed palette instead of offering a color
// picker, but the API still only accepts real hex values like #2563eb.
function isHexColor(value: string): boolean {
  if (value.length !== 7 || !value.startsWith('#')) {
    return false;
  }
  for (const character of value.slice(1)) {
    if (!'0123456789abcdefABCDEF'.includes(character)) {
      return false;
    }
  }
  return true;
}

const hexColorSchema = z
  .string()
  .refine(isHexColor, { error: 'color must be a hex value like #2563eb' });

// 6.3 tag creation/rename bodies, mirroring the column ones. Both fields are
// required on rename: the editor always submits the label with its color.
export const tagCreateSchema = z.object({
  label: z.string().trim().min(1).max(200),
  color: hexColorSchema,
  eventId: z.string().min(1).max(64),
});

export const tagUpdateSchema = z.object({
  label: z.string().trim().min(1).max(200),
  color: hexColorSchema,
  eventId: z.string().min(1).max(64),
});

export type Tag = z.infer<typeof tagSchema>;
export type TagCreate = z.infer<typeof tagCreateSchema>;
export type TagUpdate = z.infer<typeof tagUpdateSchema>;

export type Priority = Tag;
