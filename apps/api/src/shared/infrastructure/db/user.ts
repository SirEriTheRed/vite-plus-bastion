// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: EriTheRed aka Azelann Borde <azelann.borde@gmail.com>
//
// SPDX-License-Identifier: MIT

// The `user` table belongs to better-auth (migration 0001); this is only the
// kysely view of the columns the API reads. Writes go through better-auth.
export interface UserTable {
  id: string;
  name: string;
  email: string;
  image: string | null;
}
