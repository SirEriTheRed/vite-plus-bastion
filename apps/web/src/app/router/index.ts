// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { createRouter, createWebHistory } from 'vue-router';

import { postsRoutes } from '../../modules/posts';
import { tasksRoutes } from '../../modules/tasks';

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [...postsRoutes, ...tasksRoutes],
});
