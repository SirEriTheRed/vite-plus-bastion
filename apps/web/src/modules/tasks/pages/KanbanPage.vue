<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
import { onMounted, ref } from "vue";
import { VueDraggable } from "vue-draggable-plus";

import TaskColumn from "../components/TaskColumn.vue";
import { fetchProjectById } from "../services/projects-api.service";
import type { TaskColumn as TaskColumnData } from "../types/task.types";

const DEFAULT_PROJECT_ID = 1;
const columns = ref<TaskColumnData[]>([]);

onMounted(() => {
  fetchProjectById(DEFAULT_PROJECT_ID)
    .then((project) => {
      columns.value = project.columns;
    })
    .catch(() => {
      // placeholder data may be missing; the board stays empty
    });
});
</script>

<template>
  <VueDraggable
    v-model="columns"
    class="flex h-fit w-full flew-row gap-4 overflow-scroll p-6"
    :animation="150"
    :force-fallback="true"
    fallback-class="is-dragged"
    ghostClass="ghost"
    easing="ease-in-out"
    tag="div"
  >
    <TaskColumn
      v-for="column in columns"
      :key="column.title"
      :column="column"
    />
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
