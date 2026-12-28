<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
SPDX-FileContributor: Azelann Borde

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import type { Priority, Tag, Task } from '@vite-bastion/contracts';
import type { TaskCreate } from '@vite-bastion/contracts';
import { createTask } from '../services/tasks-api.service';

// ── props / emits ─────────────────────────────────────────────────────────
// `columnId`  the column the new card lands in
// `users`     the assignable users (id -> name), ids are strings (better-auth)
// `open`      v-model: the parent owns the visibility, the modal never hides itself
// emits:
//   'created'  the server accepted the card — the parent closes the modal
//   'error'    the request failed — the parent closes and may refetch
const props = defineProps<{
  columnId: number;
  priorities: Priority[];
  tags: Tag[];
  users: { id: string; name: string }[];
  open: boolean;
  // the board sync's rememberEvent: marks the insert's eventId as seen
  // BEFORE the request so the socket echo of our own creation never lands
  rememberEvent: (eventId: string) => void;
}>();

const emit = defineEmits<{
  created: [task: Task];
  error: [message: string];
  close: [];
}>();

// ── form state ─────────────────────────────────────────────────────────────
const title = ref('');
const description = ref('');
const priorityId = ref<number | undefined>(undefined);
const dueDate = ref('');
const selectedTagsIds = ref<number[]>([]);
const selectedUsersIds = ref<string[]>([]);
const isSubmitting = ref(false);

// priorities load async in the parent: preselect the first one when they arrive
watch(
  () => props.priorities,
  (priorities) => {
    if (priorityId.value === undefined && priorities.length > 0) {
      priorityId.value = priorities[0]?.id;
    }
  },
  { immediate: true }
);

const isSubmittable = computed(
  () => title.value.trim().length > 0 && priorityId.value !== undefined
);

function resetForm(): void {
  title.value = '';
  description.value = '';
  priorityId.value = props.priorities[0]?.id;
  dueDate.value = '';
  selectedTagsIds.value = [];
  selectedUsersIds.value = [];
}

async function handleSubmit(): Promise<void> {
  if (!isSubmittable.value || isSubmitting.value) {
    return;
  }
  isSubmitting.value = true;

  try {
    const eventId = crypto.randomUUID();
    props.rememberEvent(eventId);
    const body: TaskCreate = {
      columnId: props.columnId,
      title: title.value.trim(),
      description: description.value,
      priorityId: priorityId.value as number,
      eventId,
      ...(dueDate.value ? { dueDate: dueDate.value } : {}),
      ...(selectedTagsIds.value.length > 0 ? { tagsIds: selectedTagsIds.value } : {}),
      ...(selectedUsersIds.value.length > 0 ? { attributedUsersIds: selectedUsersIds.value } : {}),
    };
    const task = await createTask(body);
    resetForm();
    emit('created', task);
  } catch (error) {
    emit('error', error instanceof Error ? error.message : 'task creation failed');
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <!--
  Redesign me freely: the logic lives in the <script> above (state, validation
  gate isSubmittable, submit -> 'created' | 'error'). Only keep the form
  fields' v-model bindings and the @submit handler when you restyle.
  -->
  <div v-if="open" class="fixed inset-0 z-100 flex items-center justify-center">
    <div class="absolute inset-0 bg-black/60" @click="emit('close')" />
    <div
      class="relative z-10 flex w-160 flex-col gap-4 rounded-2xl border-2 border-border bg-surface p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Create a task"
    >
      <h2 class="text-xl font-bold">Create a task</h2>

      <form class="flex flex-col gap-4" @submit.prevent="handleSubmit">
        <label class="flex flex-col gap-1">
          Title
          <input
            v-model="title"
            class="rounded-lg border-2 border-border bg-bg p-2"
            name="title"
            placeholder="What needs to be done?"
            required
            type="text"
          />
        </label>

        <label class="flex flex-col gap-1">
          Description
          <textarea
            v-model="description"
            class="rounded-lg border-2 border-border bg-bg p-2"
            name="description"
            rows="3"
          />
        </label>

        <label class="flex flex-col gap-1">
          Priority
          <select
            v-model.number="priorityId"
            class="rounded-lg border-2 border-border bg-bg p-2"
            name="priority"
          >
            <option v-for="p in priorities" :key="p.id" :value="p.id">{{ p.label }}</option>
          </select>
        </label>

        <label class="flex flex-col gap-1">
          Due date
          <input
            v-model="dueDate"
            class="rounded-lg border-2 border-border bg-bg p-2"
            name="due-date"
            type="date"
          />
        </label>

        <fieldset class="flex flex-col gap-1">
          <legend>Tags</legend>
          <div class="flex flex-row flex-wrap gap-2">
            <label v-for="tag in tags" :key="tag.id" class="flex flex-row items-center gap-1">
              <input v-model="selectedTagsIds" :value="tag.id" type="checkbox" />
              {{ tag.label }}
            </label>
          </div>
        </fieldset>

        <fieldset class="flex flex-col gap-1">
          <legend>Assignees</legend>
          <div class="flex flex-row flex-wrap gap-2">
            <label v-for="user in users" :key="user.id" class="flex flex-row items-center gap-1">
              <input v-model="selectedUsersIds" :value="user.id" type="checkbox" />
              {{ user.name }}
            </label>
          </div>
        </fieldset>

        <button
          :disabled="!isSubmittable || isSubmitting"
          class="rounded-lg border-2 border-accent bg-accent-fill p-2 font-bold text-on-accent disabled:opacity-50"
          type="submit"
        >
          {{ isSubmitting ? 'Creating…' : 'Create' }}
        </button>
      </form>
    </div>
  </div>
</template>
