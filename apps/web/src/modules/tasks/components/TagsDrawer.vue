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
  DrawerContent,
  DrawerDescription,
  DrawerHandle,
  DrawerOverlay,
  DrawerPortal,
  DrawerRoot,
  DrawerTitle,
  DrawerViewport,
  DrawerVirtualKeyboardProvider,
  EditableArea,
  EditableInput,
  EditablePreview,
  EditableRoot,
  TagsInputInput,
  TagsInputItem,
  TagsInputRoot,
} from 'reka-ui';
import { ref, watch } from 'vue';

import type { Tag, TagCreate, TagUpdate } from '@vite-bastion/contracts';

// ── props / emits ─────────────────────────────────────────────────────────
// `open` the parent owns visibility, the drawer never hides itself
// emits:
//   'changed' the tag list changed on the server — the parent reloads the tags
//   'close'   the parent closes the drawer
const props = defineProps<{
  open: boolean;
  tags: Tag[];
  rememberEvent: (eventId: string) => void;
}>();

const emit = defineEmits<{
  changed: [];
  // a tag was just created — the parent can assign it to the task being edited
  created: [tag: Tag];
  close: [];
}>();

import { createEventId } from '../services/event-id';
import { createTag, deleteTag, updateTag } from '../services/tags-api.service';

// colors assigned to new tags, cycling — there is no color editor yet
const TAG_COLORS = ['#dc2626', '#d97706', '#2563eb', '#16a34a', '#9333ea', '#0891b2'];
// id of a chip the user just typed: it becomes real only once the POST lands
const PENDING_TAG_ID = -1;

const chips = ref<Tag[]>([]);
const errorMessage = ref('');
// the tag staged for deletion survives the dialog closing (the action's own
// close handler runs before the click handler), the open flag does not
const pendingDelete = ref<Tag | undefined>(undefined);
const isDeleteDialogOpen = ref(false);

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      chips.value = [...props.tags];
      errorMessage.value = '';
      pendingDelete.value = undefined;
      isDeleteDialogOpen.value = false;
    }
  },
  { immediate: true }
);

// The root appends the typed string itself, so the converter decides what a
// new chip is: an existing tag with that label (the root then rejects the
// duplicate) or a pending placeholder the POST will make real.
function convertTag(typed: string): Tag {
  const label = typed.trim();
  const existing = chips.value.find((tag) => tag.label === label);
  if (existing) {
    return existing;
  }
  return {
    id: PENDING_TAG_ID,
    label,
    // the modulo stays inside the palette: the fallback only satisfies noUncheckedIndexedAccess
    color: TAG_COLORS[chips.value.length % TAG_COLORS.length] ?? '#dc2626',
  };
}

// Chips travel through reka's reactive v-model, so the object the add event
// carries is never the same reference as the one in `chips`: match pending
// chips on id + label instead (both stay stable until the POST lands).
function isPendingPayload(tag: Tag, payload: Tag): boolean {
  return tag.id === payload.id && tag.label === payload.label;
}

function handleInvalid(): void {
  errorMessage.value = 'A tag with this name already exists';
}

function handleTagAdded(payload: Tag): void {
  const eventId = createEventId();
  props.rememberEvent(eventId);
  const body: TagCreate = { label: payload.label, color: payload.color, eventId };
  createTag(body)
    .then((created) => {
      chips.value = chips.value.some((tag) => isPendingPayload(tag, payload))
        ? chips.value.map((tag) => (isPendingPayload(tag, payload) ? created : tag))
        : [...chips.value, created];
      errorMessage.value = '';
      emit('created', created);
    })
    .catch(() => {
      chips.value = chips.value.filter((tag) => !isPendingPayload(tag, payload));
      errorMessage.value = 'The tag could not be created';
    });
}

function handleRename(tag: Tag, value: string): void {
  const label = value.trim();
  if (!label) {
    errorMessage.value = 'A tag needs a name';
    return;
  }
  if (label === tag.label || tag.id === PENDING_TAG_ID) {
    return;
  }
  if (chips.value.some((other) => other.id !== tag.id && other.label === label)) {
    errorMessage.value = 'A tag with this name already exists';
    return;
  }
  errorMessage.value = '';
  const previousLabel = tag.label;
  const eventId = createEventId();
  props.rememberEvent(eventId);
  chips.value = chips.value.map((other) => (other.id === tag.id ? { ...other, label } : other));
  const body: TagUpdate = { label, color: tag.color, eventId };
  updateTag(tag.id, body)
    .then(() => emit('changed'))
    .catch(() => {
      chips.value = chips.value.map((other) =>
        other.id === tag.id ? { ...other, label: previousLabel } : other
      );
      errorMessage.value = 'The rename failed';
    });
}

function askDelete(tag: Tag): void {
  pendingDelete.value = tag;
  isDeleteDialogOpen.value = true;
}

// The Backspace path removes the chip before any confirmation: put it back,
// then ask — every deletion goes through the dialog, never around it.
function handleComponentRemove(tag: Tag): void {
  if (!chips.value.includes(tag)) {
    chips.value = [...chips.value, tag];
  }
  pendingDelete.value = tag;
  isDeleteDialogOpen.value = true;
}

async function confirmDelete(): Promise<void> {
  const tag = pendingDelete.value;
  isDeleteDialogOpen.value = false;
  if (!tag) {
    return;
  }
  pendingDelete.value = undefined;
  if (tag.id === PENDING_TAG_ID) {
    chips.value = chips.value.filter((other) => other !== tag);
    return;
  }
  const eventId = createEventId();
  props.rememberEvent(eventId);
  chips.value = chips.value.filter((other) => other.id !== tag.id);
  try {
    await deleteTag(tag.id, eventId);
    errorMessage.value = '';
    emit('changed');
  } catch {
    chips.value = [...chips.value, tag];
    errorMessage.value = 'The tag could not be deleted';
  }
}
</script>

<template>
  <DrawerRoot
    :open="open"
    :snap-points="[0.6, 0.95]"
    @update:open="(value) => (value ? undefined : emit('close'))"
  >
    <DrawerVirtualKeyboardProvider>
      <DrawerPortal>
        <DrawerOverlay class="fixed inset-0 z-110 bg-black/60" />
        <DrawerViewport>
          <DrawerContent
            class="drawer-sheet fixed z-110 flex max-h-[95dvh] flex-col gap-4 border-2 border-border bg-surface focus:outline-none max-md:inset-x-0 max-md:bottom-0 max-md:w-full max-md:rounded-t-2xl max-md:rounded-b-none max-md:border-b-0 max-md:p-6 max-md:pb-[calc(1.5rem+env(safe-area-inset-bottom,0px)+var(--drawer-keyboard-inset,0px))] md:top-1/2 md:left-1/2 md:w-160 md:max-w-[calc(100dvw-2rem)] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-2xl md:p-6"
          >
            <DrawerHandle
              class="mx-auto mb-1 h-1.5 w-10 rounded-full bg-border max-md:block md:hidden"
            />
            <DrawerTitle class="text-xl font-bold">Manage tags</DrawerTitle>
            <DrawerDescription class="sr-only">
              Type a name and press Enter to create a tag, double-click a tag to rename it, use the
              cross to delete it.
            </DrawerDescription>

            <TagsInputRoot
              v-model="chips"
              :convert-value="convertTag"
              class="flex w-full flex-row flex-wrap items-center gap-2 rounded-lg border-2 border-border bg-bg p-2 focus-within:border-accent"
              @add-tag="handleTagAdded"
              @remove-tag="handleComponentRemove"
              @invalid="handleInvalid"
            >
              <TagsInputItem
                v-for="tag in chips"
                :key="tag.label"
                :value="tag"
                class="flex flex-row items-center gap-1 rounded-lg border-2 px-2 py-1"
                :style="{
                  color: tag.color,
                  borderColor: tag.color,
                  backgroundColor: `color-mix(in srgb, ${tag.color} 20%, transparent)`,
                }"
              >
                <EditableRoot
                  :key="tag.label"
                  :default-value="tag.label"
                  :max-length="200"
                  activation-mode="dblclick"
                  submit-mode="both"
                  data-reka-swipe-ignore
                  class="min-w-0"
                  @submit="(value) => handleRename(tag, value ?? '')"
                >
                  <EditableArea class="flex min-w-0 flex-row">
                    <EditablePreview class="cursor-text truncate" title="Double-click to rename" />
                    <EditableInput
                      class="w-full min-w-0 rounded bg-bg px-1 text-text outline-none"
                    />
                  </EditableArea>
                </EditableRoot>
                <button
                  type="button"
                  class="shrink-0 text-muted hover:text-danger"
                  :aria-label="`Delete tag ${tag.label}`"
                  @click="askDelete(tag)"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    class="size-4"
                    aria-hidden="true"
                  >
                    <path
                      d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"
                      fill="currentColor"
                    />
                  </svg>
                </button>
              </TagsInputItem>
              <TagsInputInput
                placeholder="Add a tag, press Enter"
                class="min-w-40 flex-1 bg-transparent px-1 py-1 text-text placeholder:text-muted focus:outline-none"
              />
            </TagsInputRoot>

            <p v-if="errorMessage" class="text-sm text-danger" role="alert">{{ errorMessage }}</p>

            <AlertDialogRoot
              :open="isDeleteDialogOpen"
              @update:open="(value) => (value ? undefined : (isDeleteDialogOpen = false))"
            >
              <AlertDialogPortal>
                <AlertDialogOverlay class="fixed inset-0 z-120 bg-black/60" />
                <AlertDialogContent
                  class="fixed top-1/2 left-1/2 z-120 flex w-100 max-w-[calc(100dvw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-2xl border-2 border-border bg-surface p-6 focus:outline-none"
                >
                  <AlertDialogTitle class="text-xl font-bold">Delete this tag?</AlertDialogTitle>
                  <AlertDialogDescription class="text-muted">
                    “{{ pendingDelete?.label }}” will be removed from every task using it. This
                    cannot be undone.
                  </AlertDialogDescription>
                  <div class="flex flex-row justify-end gap-2">
                    <AlertDialogCancel
                      class="rounded-lg border-2 border-border p-3 font-bold text-text hover:bg-bg"
                    >
                      Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                      class="rounded-lg border-2 border-danger bg-danger p-3 font-bold text-white hover:opacity-90"
                      @click="confirmDelete"
                    >
                      Delete
                    </AlertDialogAction>
                  </div>
                </AlertDialogContent>
              </AlertDialogPortal>
            </AlertDialogRoot>
          </DrawerContent>
        </DrawerViewport>
      </DrawerPortal>
    </DrawerVirtualKeyboardProvider>
  </DrawerRoot>
</template>
