<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
import { onMounted, ref } from 'vue';

import TaskColumn from '../components/TaskColumn.vue';
import { fetchColumns } from '../services/columns-api.service';
import type { TaskColumn as TaskColumnData } from '../types/task.types';

const columns = ref<TaskColumnData[]>([]);

onMounted(() => {
  fetchColumns()
    .then((data) => {
      columns.value = data;
    })
    .catch(() => {
      // placeholder data may be missing; the board stays empty
    });
});
</script>

<template>
  <div class="flex h-fit w-full flex-row gap-4 overflow-scroll p-6 text-text">
    <TaskColumn v-for="column in columns" :key="column.title" :column="column" />
  </div>
</template>
