// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import type { RouteRecordRaw } from 'vue-router';

// eslint-disable-next-line @typescript-eslint/naming-convention
import KanbanPage from './pages/KanbanPage.vue';
// eslint-disable-next-line @typescript-eslint/naming-convention
import ProjectsPage from './pages/ProjectsPage.vue';

export const tasksRoutes: RouteRecordRaw[] = [
  { path: '/tasks', name: 'tasks', component: KanbanPage },
  { path: '/projects', name: 'projects', component: ProjectsPage },
];
