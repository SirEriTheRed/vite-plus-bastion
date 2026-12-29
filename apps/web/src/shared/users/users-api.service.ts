// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import type { User } from '@vite-bastion/contracts';

const USERS_URL = `${import.meta.env.BASE_URL}usersPlaceHolder.json`;

export async function fetchUser(userId: string): Promise<User> {
  const response = await fetch(USERS_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch user: ${String(response.status)}`);
  }

  const users = (await response.json()) as User[];
  const user = users.find((candidate) => candidate.id === userId);

  if (!user) {
    throw new Error(`user not found: ${userId}`);
  }

  return user;
}

// The assignable-user picker loads the whole placeholder list once; it moves
// to /api/users when that endpoint exists (TODO 6.3).
export async function fetchUsers(): Promise<User[]> {
  const response = await fetch(USERS_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch users: ${String(response.status)}`);
  }

  return (await response.json()) as User[];
}
