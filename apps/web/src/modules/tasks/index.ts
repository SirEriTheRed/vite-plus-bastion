// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import type { RouteRecordRaw } from 'vue-router';

// eslint-disable-next-line @typescript-eslint/naming-convention
import KanbanPage from './pages/KanbanPage.vue';

export const tasksRoutes: RouteRecordRaw[] = [
  { path: '/tasks', name: 'tasks', component: KanbanPage },
];
