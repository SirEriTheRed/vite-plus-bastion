// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import type { User } from '@vite-bastion/contracts';

const USERS_URL = `${import.meta.env.BASE_URL}usersPlaceHolder.json`;

export async function fetchUser(userId: number): Promise<User> {
  const response = await fetch(USERS_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch user: ${String(response.status)}`);
  }

  const users = (await response.json()) as User[];
  const user = users.find((candidate) => candidate.id === userId);

  if (!user) {
    throw new Error(`user not found: ${String(userId)}`);
  }

  return user;
}
