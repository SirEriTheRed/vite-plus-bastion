// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import type { Task } from '@vite-bastion/contracts';
import { defineStore } from 'pinia';
import { ref } from 'vue';

import { fetchTasks } from '../services/tasks-api.service';

export const useTasksStore = defineStore('tasks', () => {
  const tasks = ref<Task[]>([]);
  const isLoading = ref(false);

  async function getTasks(): Promise<void> {
    isLoading.value = true;
    try {
      tasks.value = await fetchTasks();
    } finally {
      isLoading.value = false;
    }
  }

  return { tasks, isLoading, getTasks };
});
