// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { storeToRefs } from 'pinia';

import { useTasksStore } from '../stores/use-tasks.store';

// eslint-disable-next-line verb/naming-convention
export function useTasks() {
  const tasksStore = useTasksStore();
  const { tasks, isLoading } = storeToRefs(tasksStore);

  return { tasks, isLoading, getTasks: () => tasksStore.getTasks() };
}
