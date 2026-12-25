// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import type { Project } from '@vite-bastion/contracts';

const PROJECTS_URL = `${import.meta.env.BASE_URL}projectsPlaceHolder.json`;

export async function fetchProjectById(projectId: number): Promise<Project> {
  const response = await fetch(PROJECTS_URL);

  if (!response.ok) {
    throw new Error(`Failed to fetch projects: ${String(response.status)}`);
  }

  const projects = (await response.json()) as Project[];
  const project = projects.find((candidate) => candidate.id === projectId);

  if (!project) {
    throw new Error(`project not found: ${String(projectId)}`);
  }

  return project;
}
