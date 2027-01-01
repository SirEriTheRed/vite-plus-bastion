<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
SPDX-FileContributor: Azelann Borde

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
import { computed } from 'vue';
import {
  ComboboxAnchor,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxTrigger,
  ComboboxViewport,
} from 'reka-ui';

import type { User } from '@vite-bastion/contracts';
import UserAvatar from './UserAvatar.vue';

const props = withDefaults(
  defineProps<{
    users: User[];
    multiple?: boolean;
    name: string;
    placeholder?: string;
    selectedIds?: string[];
  }>(),
  {
    multiple: false,
    placeholder: 'Pick a user',
    selectedIds: () => [],
  }
);

const emit = defineEmits<{
  select: [userId: string];
  'update:selectedIds': [selectedIds: string[]];
}>();

const selectedUsers = computed(() =>
  props.users.filter((user) => props.selectedIds.includes(user.id))
);

// reka's combobox is controlled here: every user interaction flows through
// this handler so single- and multiple-selection consumers share one shape.
function handleUpdate(value: string | string[] | undefined): void {
  // single-select toggles the current value off as `undefined` (Listbox selectionBehavior: "toggle")
  if (value === undefined) {
    emit('update:selectedIds', []);
    return;
  }
  const selectedIds = Array.isArray(value) ? value : [value];
  emit('update:selectedIds', selectedIds);
  const lastSelectedId = selectedIds.at(-1);
  if (lastSelectedId !== undefined) {
    emit('select', lastSelectedId);
  }
}
</script>

<template>
  <ComboboxRoot
    :model-value="selectedIds"
    :multiple="multiple"
    :name="name"
    @update:model-value="handleUpdate"
  >
    <ComboboxAnchor
      class="flex w-full flex-row items-center gap-1 rounded-lg border-2 border-border bg-bg p-2 focus-within:border-accent"
    >
      <div v-if="selectedUsers.length > 0" class="flex shrink-0 flex-row -space-x-2">
        <!-- no name text next to these chips, so the avatar is the selection's only announcement -->
        <UserAvatar v-for="user in selectedUsers" :key="user.id" :user="user" :decorative="false" />
      </div>
      <ComboboxInput
        class="min-w-0 flex-1 bg-transparent p-1 text-left text-text outline-none placeholder:text-muted"
        :display-value="() => ''"
        :placeholder="placeholder"
      />
      <ComboboxTrigger
        class="flex size-10 shrink-0 items-center justify-center rounded-md text-muted hover:bg-surface"
        aria-label="Toggle the user list"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="block size-7 shrink-0">
          <path d="M0 0h24v24H0z" fill="none" />
          <path
            fill="currentColor"
            d="M18 11h-2q-.425 0-.712-.288T15 10t.288-.712T16 9h2V7q0-.425.288-.712T19 6t.713.288T20 7v2h2q.425 0 .713.288T23 10t-.288.713T22 11h-2v2q0 .425-.288.713T19 14t-.712-.288T18 13zm-11.825-.175Q5 9.65 5 8t1.175-2.825T9 4t2.825 1.175T13 8t-1.175 2.825T9 12t-2.825-1.175M1 18v-.8q0-.85.438-1.562T2.6 14.55q1.55-.775 3.15-1.162T9 13t3.25.388t3.15 1.162q.725.375 1.163 1.088T17 17.2v.8q0 .825-.587 1.413T15 20H3q-.825 0-1.412-.587T1 18"
          />
        </svg>
      </ComboboxTrigger>
    </ComboboxAnchor>
    <ComboboxPortal>
      <ComboboxContent
        class="z-100 rounded-lg border-2 border-border bg-bg p-2 shadow-lg"
        position="popper"
        :side-offset="4"
      >
        <ComboboxViewport>
          <ComboboxEmpty class="p-2 text-muted">No user found.</ComboboxEmpty>
          <ComboboxItem
            v-for="user in users"
            :key="user.id"
            :value="user.id"
            class="flex cursor-pointer flex-row items-center gap-2 rounded-md p-2 data-[highlighted]:bg-surface"
          >
            <UserAvatar :user="user" />
            <span class="flex-1">{{ user.name }}</span>
            <ComboboxItemIndicator>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="size-5">
                <path d="M0 0h24v24H0z" fill="none" />
                <path
                  fill="currentColor"
                  d="m9.55 17.6l-4.85-4.85q-.3-.3-.288-.7t.313-.7q.3-.275.7-.288t.7.288l3.55 3.55l8.55-8.55q.3-.3.7-.288t.7.313q.275.3.288.7t-.288.7l-9.25 9.25q-.3.3-.7.3t-.7-.3"
                />
              </svg>
            </ComboboxItemIndicator>
          </ComboboxItem>
        </ComboboxViewport>
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>
