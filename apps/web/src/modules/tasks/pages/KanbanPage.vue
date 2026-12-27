<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { VueDraggable } from 'vue-draggable-plus';

import TaskColumn from '../components/TaskColumn.vue';
import { useBoardSync } from '../composables/use-board-sync';
import { fetchProjectById } from '../services/projects-api.service';
import type { TaskColumn as TaskColumnData } from '@vite-bastion/contracts';

const DEFAULT_PROJECT_ID = 1;
const columns = ref<TaskColumnData[]>([]);

function fetchBoard(): void {
  fetchProjectById(DEFAULT_PROJECT_ID)
    .then((project) => {
      columns.value = project.columns;
    })
    .catch(() => {
      // placeholder data may be missing; the board stays empty
    });
}

let boardSync: { close: () => void } | undefined;

onMounted(() => {
  fetchBoard();
  // every (re)connect refetches the whole board: notifications sent while the
  // socket was down were not queued, the refetch is what closes the gap
  boardSync = useBoardSync({ projectId: DEFAULT_PROJECT_ID, onReconnect: fetchBoard });
});

onUnmounted(() => {
  boardSync?.close();
});
</script>

<template>
  <VueDraggable
    v-model="columns"
    class="flex h-fit w-full flex-col gap-4 overflow-scroll p-6 md:flex-row"
    :animation="150"
    :force-fallback="true"
    fallback-class="is-dragged"
    ghostClass="ghost"
    easing="ease-in-out"
    tag="div"
  >
    <TaskColumn v-for="column in columns" :key="column.title" :column="column" />
  </VueDraggable>
</template>

<style>
.is-dragged {
  transform: rotate(6deg);
  outline-style: solid;
  outline-width: 2px;
  outline-color: var(--color-accent-fill);
  width: 100px;
}

.ghost {
  background-color: var(--color-subtle);
  border: none;
}

.ghost > * {
  visibility: hidden;
}
</style>
