<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
import { VueDraggable } from 'vue-draggable-plus';
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogRoot,
  AlertDialogTitle,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from 'reka-ui';
import type { Priority, Tag, TaskColumn } from '@vite-bastion/contracts';
import TaskCard from './TaskCard.vue';

defineProps<{ column: TaskColumn; tags: Tag[]; priorities: Priority[] }>();
const emit = defineEmits<{
  'drag-start': [];
  'drag-end': [event: { oldIndex: number | null | undefined }];
  'add-task': [];
  'edit-column': [];
  'delete-column': [];
  'edit-task': [taskId: number];
  'delete-task': [taskId: number];
}>();

const isConfirmingDelete = defineModel<boolean>('confirming-delete', { default: false });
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
        <!-- the delete confirmation is an AlertDialog nested on the menu item
        (reka pattern): the dropdown closes, the alert opens -->
        <DropdownMenuRoot>
          <DropdownMenuTrigger
            class="flex size-10 items-center justify-center rounded-md text-muted hover:bg-bg hover:text-text"
            aria-label="Column actions"
            @pointerdown.stop
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              class="block size-6 shrink-0"
            >
              <path d="M0 0h24v24H0z" fill="none" />
              <path
                fill="currentColor"
                d="M6 14q-.825 0-1.412-.587T4 12t.588-1.412T6 10t1.413.588T8 12t-.587 1.413T6 14m6 0q-.825 0-1.412-.587T10 12t.588-1.412T12 10t1.413.588T14 12t-.587 1.413T12 14m6 0q-.825 0-1.412-.587T16 12t.588-1.412T18 10t1.413.588T20 12t-.587 1.413T18 14"
              />
            </svg>
          </DropdownMenuTrigger>
          <DropdownMenuPortal>
            <DropdownMenuContent
              class="z-100 w-40 rounded-lg border-2 border-border bg-bg p-1 shadow-lg"
              align="end"
              :side-offset="4"
            >
              <DropdownMenuItem
                class="flex cursor-pointer flex-row items-center gap-2 rounded-md p-2 text-text data-[highlighted]:bg-surface"
                @select="emit('edit-column')"
              >
                Rename column
              </DropdownMenuItem>
              <DropdownMenuItem
                class="flex cursor-pointer flex-row items-center gap-2 rounded-md p-2 text-danger data-[highlighted]:bg-surface"
                @select="isConfirmingDelete = true"
              >
                Delete column
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenuPortal>
        </DropdownMenuRoot>
        <AlertDialogRoot v-model:open="isConfirmingDelete">
          <AlertDialogPortal>
            <AlertDialogOverlay class="fixed inset-0 z-100 bg-black/60" />
            <AlertDialogContent
              class="fixed top-1/2 left-1/2 z-100 flex w-100 max-w-[calc(100dvw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-2xl border-2 border-border bg-surface p-6 focus:outline-none"
            >
              <AlertDialogTitle class="text-xl font-bold">Delete this column?</AlertDialogTitle>
              <AlertDialogDescription class="text-muted">
                “{{ column.title }}” and its {{ column.tasks.length }} tasks will be removed from
                the board. This cannot be undone.
              </AlertDialogDescription>
              <div class="flex flex-row justify-end gap-2">
                <AlertDialogCancel
                  class="rounded-lg border-2 border-border p-3 font-bold text-text hover:bg-bg"
                >
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  class="rounded-lg border-2 border-danger bg-danger p-3 font-bold text-white hover:opacity-90"
                  @click="emit('delete-column')"
                >
                  Delete
                </AlertDialogAction>
              </div>
            </AlertDialogContent>
          </AlertDialogPortal>
        </AlertDialogRoot>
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
        :tags="tags"
        :priorities="priorities"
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
