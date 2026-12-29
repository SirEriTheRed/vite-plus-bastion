<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
import {
  DrawerContent,
  DrawerDescription,
  DrawerHandle,
  DrawerOverlay,
  DrawerPortal,
  DrawerRoot,
  DrawerTitle,
  DrawerViewport,
  DrawerVirtualKeyboardProvider,
  FieldError,
  FieldLabel,
  FieldRoot,
  FormRoot,
} from 'reka-ui';
import { computed, ref, watch } from 'vue';

import type { TaskColumn } from '@vite-bastion/contracts';

// ── props / emits ─────────────────────────────────────────────────────────
// `column` (optional) — present when renaming, its title prefills the form;
// absent when creating: the form starts empty.
// `open` the parent owns visibility, the drawer never hides itself
// emits:
//   'saved'  the server accepted — the parent closes the drawer
//   'error'  the request failed — the parent closes and may refetch
const props = defineProps<{
  open: boolean;
  // only used when creating; renaming uses the column's own project
  projectId: number;
  column?: TaskColumn | undefined;
  submitLabel: string;
  rememberEvent: (eventId: string) => void;
}>();

const emit = defineEmits<{
  saved: [title: string];
  error: [message: string];
  close: [];
}>();

import { createEventId } from '../services/event-id';
import { createProjectColumn, renameProjectColumn } from '../services/project-columns-api.service';

const title = ref('');
const isSubmitting = ref(false);

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      title.value = props.column?.title ?? '';
    }
  },
  { immediate: true }
);

const isSubmittable = computed(() => title.value.trim().length > 0);

async function handleSubmit(): Promise<void> {
  if (!isSubmittable.value || isSubmitting.value) {
    return;
  }
  isSubmitting.value = true;

  try {
    const eventId = createEventId();
    props.rememberEvent(eventId);
    if (props.column) {
      await renameProjectColumn(props.column.id, { title: title.value.trim(), eventId });
    } else {
      const created = await createProjectColumn({
        projectId: props.projectId,
        title: title.value.trim(),
        eventId,
      });
      emit('saved', created.title);
      return;
    }
    emit('saved', title.value.trim());
  } catch (error) {
    emit('error', error instanceof Error ? error.message : 'column save failed');
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <!--
  Redesign me freely: the logic lives in the <script> above (state, validation
  gate isSubmittable, submit -> 'saved' | 'error'). Only keep the form field's
  v-model binding, the @submit handler and the props/emits contract when you
  restyle.
  -->
  <DrawerRoot
    :open="open"
    :snap-points="[0.6, 0.95]"
    @update:open="(value) => (value ? undefined : emit('close'))"
  >
    <DrawerVirtualKeyboardProvider>
      <DrawerPortal>
        <DrawerOverlay class="fixed inset-0 z-100 bg-black/60" />
        <DrawerViewport>
          <DrawerContent
            class="drawer-sheet fixed z-100 flex max-h-[95dvh] flex-col gap-4 border-2 border-border bg-surface focus:outline-none max-md:inset-x-0 max-md:bottom-0 max-md:w-full max-md:rounded-t-2xl max-md:rounded-b-none max-md:border-b-0 max-md:p-6 max-md:pb-[calc(1.5rem+env(safe-area-inset-bottom,0px)+var(--drawer-keyboard-inset,0px))] md:top-1/2 md:left-1/2 md:w-160 md:max-w-[calc(100dvw-2rem)] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-2xl md:p-6"
          >
            <DrawerHandle
              class="mx-auto mb-1 h-1.5 w-10 rounded-full bg-border max-md:block md:hidden"
            />
            <DrawerTitle class="text-xl font-bold">
              {{ column ? 'Rename column' : 'Add a column' }}
            </DrawerTitle>
            <DrawerDescription class="sr-only">
              Name the column, then submit to save it to the board.
            </DrawerDescription>

            <FormRoot class="flex flex-col gap-4" @submit.prevent="handleSubmit">
              <FieldRoot name="title" required>
                <FieldLabel class="flex flex-col gap-1 text-lg font-semibold">Title</FieldLabel>
                <input
                  v-model="title"
                  class="w-full rounded-lg border-2 border-border bg-bg p-2 text-text placeholder:text-muted data-[invalid]:border-danger"
                  name="title"
                  placeholder="Column name"
                  type="text"
                />
                <FieldError match="valueMissing" class="text-sm text-danger">
                  A title is required
                </FieldError>
              </FieldRoot>

              <button
                :disabled="!isSubmittable || isSubmitting"
                class="rounded-lg border-2 border-accent bg-accent-fill p-3 text-lg font-bold text-on-accent disabled:opacity-50"
                type="submit"
              >
                {{ isSubmitting ? 'Saving…' : submitLabel }}
              </button>
            </FormRoot>
          </DrawerContent>
        </DrawerViewport>
      </DrawerPortal>
    </DrawerVirtualKeyboardProvider>
  </DrawerRoot>
</template>
