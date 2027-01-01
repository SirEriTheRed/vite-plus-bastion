<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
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

import { UserAvatarList } from '../../../shared/users';
import type { Priority, Tag, Task } from '@vite-bastion/contracts';

import SubTaskProgress from './SubTaskProgress.vue';
import TaskPriority from './TaskPriority.vue';
import TaskTag from './TaskTag.vue';

defineProps<{ task: Task; tags: Tag[]; priorities: Priority[] }>();
const emit = defineEmits<{ 'edit-task': []; 'delete-task': [] }>();

const isConfirmingDelete = defineModel<boolean>('confirming-delete', { default: false });
</script>

<template>
  <article
    class="flex w-full min-w-100 flex-col overflow-clip rounded-2xl border-2 border-border bg-subtle max-sm:min-w-[calc(100dvw-5rem)]"
  >
    <div
      class="flex flex-row items-center justify-between border-b-2 border-border px-4 py-2 text-text"
    >
      <div class="flex flex-row flex-wrap gap-2">
        <TaskPriority :priority-id="task.priorityId" :priorities="priorities" />
        <p class="text-lg font-semibold">{{ task.title }}</p>
      </div>
      <div class="flex flex-row items-center gap-2">
        <!-- the delete confirmation is an AlertDialog nested on the menu item
        (reka pattern): the dropdown closes, the alert opens -->
        <DropdownMenuRoot>
          <DropdownMenuTrigger
            class="flex size-8 items-center justify-center rounded-md text-muted hover:bg-surface hover:text-text"
            aria-label="Task actions"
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
                @select="emit('edit-task')"
              >
                Edit task
              </DropdownMenuItem>
              <DropdownMenuItem
                class="flex cursor-pointer flex-row items-center gap-2 rounded-md p-2 text-danger data-[highlighted]:bg-surface"
                @select="isConfirmingDelete = true"
              >
                Delete task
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
              <AlertDialogTitle class="text-xl font-bold">Delete this task?</AlertDialogTitle>
              <AlertDialogDescription class="text-muted">
                “{{ task.title }}” will be removed from the board. This cannot be undone.
              </AlertDialogDescription>
              <div class="flex flex-row justify-end gap-2">
                <AlertDialogCancel
                  class="rounded-lg border-2 border-border p-3 font-bold text-text hover:bg-bg"
                >
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  class="rounded-lg border-2 border-danger bg-danger p-3 font-bold text-white hover:opacity-90"
                  @click="emit('delete-task')"
                >
                  Delete
                </AlertDialogAction>
              </div>
            </AlertDialogContent>
          </AlertDialogPortal>
        </AlertDialogRoot>
      </div>
    </div>
    <div class="flex flex-col gap-2 px-4 py-2">
      <p class="font-light text-muted">{{ task.description }}</p>
      <ul class="flex flex-row flex-wrap gap-1">
        <TaskTag v-for="tagId in task.tagsIds" :key="tagId" :tag-id="tagId" :tags="tags" />
      </ul>
      <div
        class="flex flex-row flex-wrap items-center justify-between gap-4 border-t-2 border-border pt-2 text-muted"
      >
        <div class="flex flex-row flex-wrap gap-1">
          <div
            v-if="task.dueDate"
            class="items flex flex-row gap-1 rounded-lg border-2 border-border px-1 py-0.5"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="size-6">
              <path d="M0 0h24v24H0z" fill="none" />
              <path
                fill="currentColor"
                d="M5 22q-.825 0-1.412-.587T3 20V6q0-.825.588-1.412T5 4h1V3q0-.425.288-.712T7 2t.713.288T8 3v1h8V3q0-.425.288-.712T17 2t.713.288T18 3v1h1q.825 0 1.413.588T21 6v4.675q0 .425-.288.713t-.712.287t-.712-.288t-.288-.712V10H5v10h5.8q.425 0 .713.288T11.8 21t-.288.713T10.8 22zm9.463-.462Q13 20.075 13 18t1.463-3.537T18 13t3.538 1.463T23 18t-1.463 3.538T18 23t-3.537-1.463M18.5 17.8v-2.3q0-.2-.15-.35T18 15t-.35.15t-.15.35v2.275q0 .2.075.388t.225.337l1.525 1.525q.15.15.35.15t.35-.15t.15-.35t-.15-.35z"
              />
            </svg>
            {{ task.dueDate }}
          </div>
          <div
            v-if="task.messagesIds && task.messagesIds.length > 0"
            class="items flex flex-row gap-1 rounded-lg border-2 border-border px-1 py-0.5"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="size-6">
              <path d="M0 0h24v24H0z" fill="none" />
              <path
                fill="currentColor"
                d="m6 18l-2.3 2.3q-.475.475-1.088.213T2 19.575V4q0-.825.588-1.412T4 2h16q.825 0 1.413.588T22 4v12q0 .825-.587 1.413T20 18z"
              />
            </svg>
            {{ task.messagesIds?.length }}
          </div>
          <SubTaskProgress :sub-task-ids="task.subTasksIds ?? []" />
        </div>
        <div class="flex flex-row items-center gap-1">
          <UserAvatarList :user-ids="task.attributedUsersIds ?? []" />
        </div>
      </div>
    </div>
  </article>
</template>
