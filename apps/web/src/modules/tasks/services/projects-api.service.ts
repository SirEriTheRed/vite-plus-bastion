// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import type { Project, User } from '@vite-bastion/contracts';

const PROJECTS_URL = `${import.meta.env.BASE_URL}api/projects`;

// The whole list, for the project switcher and the "my projects" page.
export async function fetchProjects(): Promise<Project[]> {
  const response = await fetch(PROJECTS_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch projects: ${String(response.status)}`);
  }

  return (await response.json()) as Project[];
}

export async function fetchProjectById(projectId: number): Promise<Project> {
  const projects = await fetchProjects();
  const project = projects.find((candidate) => candidate.id === projectId);

  if (!project) {
    throw new Error(`project not found: ${String(projectId)}`);
  }

  return project;
}

export async function createProject(title: string): Promise<Project> {
  const response = await fetch(PROJECTS_URL, {
    method: 'POST',
    // eslint-disable-next-line @typescript-eslint/naming-convention -- HTTP header names are not camelCase
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ title }),
  });

  if (!response.ok) {
    throw new Error(`Failed to create project: ${String(response.status)}`);
  }

  return (await response.json()) as Project;
}

// Adds a user to a project; the server answers with the members as they now
// stand (adding an existing member again is a no-op).
export async function addProjectMember(projectId: number, userId: string): Promise<User[]> {
  const response = await fetch(`${PROJECTS_URL}/${String(projectId)}/members`, {
    method: 'POST',
    // eslint-disable-next-line @typescript-eslint/naming-convention -- HTTP header names are not camelCase
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ userId }),
  });

  if (!response.ok) {
    throw new Error(`Failed to add member: ${String(response.status)}`);
  }

  return (await response.json()) as User[];
}

// Same contract as the add: the remaining members come back (removing a
// non-member is a no-op server-side).
export async function removeProjectMember(projectId: number, userId: string): Promise<User[]> {
  const response = await fetch(
    `${PROJECTS_URL}/${String(projectId)}/members/${encodeURIComponent(userId)}`,
    { method: 'DELETE' }
  );

  if (!response.ok) {
    throw new Error(`Failed to remove member: ${String(response.status)}`);
  }

  return (await response.json()) as User[];
}
