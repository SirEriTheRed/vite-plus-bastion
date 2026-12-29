<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
import { VueDraggable } from 'vue-draggable-plus';
import type { TaskColumn } from '@vite-bastion/contracts';
import TaskCard from './TaskCard.vue';

defineProps<{ column: TaskColumn }>();
const emit = defineEmits<{
  'drag-start': [];
  'drag-end': [event: { oldIndex: number | null | undefined }];
  'add-task': [];
  'edit-task': [taskId: number];
  'delete-task': [taskId: number];
}>();
</script>

<template>
  <section
    class="flex h-fit min-w-fit flex-col gap-2 rounded-2xl border-2 border-border bg-surface p-4"
  >
    <div class="flex flex-row items-center justify-between">
      <div class="flex flex-row items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="size-6 text-muted">
          <path d="M0 0h24v24H0z" fill="none" />
          <path
            fill="currentColor"
            d="M12 22q-2.075 0-3.9-.788t-3.175-2.137T2.788 15.9T2 12t.788-3.9t2.137-3.175T8.1 2.788T12 2t3.9.788t3.175 2.137T21.213 8.1T22 12t-.788 3.9t-2.137 3.175t-3.175 2.138T12 22m0-2q3.35 0 5.675-2.325T20 12t-2.325-5.675T12 4T6.325 6.325T4 12t2.325 5.675T12 20"
          />
        </svg>
        <p class="text-lg font-semibold">{{ column.title }}</p>
      </div>
      <div class="flex flex-row items-center gap-2">
        <button
          class="flex size-10 items-center justify-center rounded-md text-muted hover:bg-bg hover:text-text"
          type="button"
          aria-label="Add a task to this column"
          @pointerdown.stop
          @click="emit('add-task')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="block size-8 shrink-0">
            <path d="M0 0h24v24H0z" fill="none" />
            <path
              fill="currentColor"
              d="M11 13H6q-.425 0-.712-.288T5 12t.288-.712T6 11h5V6q0-.425.288-.712T12 5t.713.288T13 6v5h5q.425 0 .713.288T19 12t-.288.713T18 13h-5v5q0 .425-.288.713T12 19t-.712-.288T11 18z"
            />
          </svg>
        </button>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="size-8 text-muted">
          <path d="M0 0h24v24H0z" fill="none" />
          <path
            fill="currentColor"
            d="M6 14q-.825 0-1.412-.587T4 12t.588-1.412T6 10t1.413.588T8 12t-.587 1.413T6 14m6 0q-.825 0-1.412-.587T10 12t.588-1.412T12 10t1.413.588T14 12t-.587 1.413T12 14m6 0q-.825 0-1.412-.587T16 12t.588-1.412T18 10t1.413.588T20 12t-.587 1.413T18 14"
          />
        </svg>
      </div>
    </div>
    <VueDraggable
      v-model="column.tasks"
      class="flex flex-col gap-2"
      group="TaskColumns"
      :animation="150"
      :force-fallback="true"
      fallback-class="is-dragged"
      ghostClass="ghost"
      easing="ease-in-out"
      @start="emit('drag-start')"
      @end="emit('drag-end', $event)"
    >
      <TaskCard
        v-for="task in column.tasks"
        :key="task.id"
        :task="task"
        @edit-task="emit('edit-task', task.id)"
        @delete-task="emit('delete-task', task.id)"
      />
    </VueDraggable>
    <button
      class="mt-2 flex w-full flex-row items-center justify-center gap-2 border-t-2 border-border pt-4 text-lg font-bold text-muted hover:text-text"
      type="button"
      @click="emit('add-task')"
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="size-8">
        <path d="M0 0h24v24H0z" fill="none" />
        <path
          fill="currentColor"
          d="M11 13H6q-.425 0-.712-.288T5 12t.288-.712T6 11h5V6q0-.425.288-.712T12 5t.713.288T13 6v5h5q.425 0 .713.288T19 12t-.288.713T18 13h-5v5q0 .425-.288.713T12 19t-.712-.288T11 18z"
        />
      </svg>
      Add a new card
    </button>
  </section>
</template>

<style>
.is-dragged {
  transform: rotate(6deg);
  outline-style: solid;
  outline-width: 2px;
  outline-color: var(--color-accent-fill);
  opacity: 1;
}

.ghost {
  background-color: var(--color-bg);
  border: none;
}

.ghost > * {
  visibility: hidden;
}
</style>
