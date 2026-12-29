<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
SPDX-FileContributor: Azelann Borde

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
import type { DateValue } from 'reka-ui';
import {
  AvatarFallback,
  AvatarImage,
  AvatarRoot,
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
  DatePickerCalendar,
  DatePickerCell,
  DatePickerCellTrigger,
  DatePickerContent,
  DatePickerField,
  DatePickerGrid,
  DatePickerGridBody,
  DatePickerGridHead,
  DatePickerGridRow,
  DatePickerHeadCell,
  DatePickerHeader,
  DatePickerHeading,
  DatePickerInput,
  DatePickerNext,
  DatePickerPrev,
  DatePickerRoot,
  DatePickerTrigger,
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
import { computed, ref, shallowRef, watch } from 'vue';

import type { Priority, Tag, Task, TaskCreate, User } from '@vite-bastion/contracts';
import { createEventId } from '../services/event-id';
import { createTask } from '../services/tasks-api.service';

// ── props / emits ─────────────────────────────────────────────────────────
// `columnId`  the column the new card lands in
// `open`      the parent owns the visibility, the modal never hides itself
// emits:
//   'created'  the server accepted the card — the parent closes the modal
//   'error'    the request failed — the parent closes and may refetch
const props = defineProps<{
  columnId: number;
  priorities: Priority[];
  tags: Tag[];
  users: User[];
  open: boolean;
  // the board sync's rememberEvent: marks the insert's eventId as seen
  // BEFORE the request so the socket echo of our own creation never lands
  rememberEvent: (eventId: string) => void;
}>();

const emit = defineEmits<{
  created: [task: Task];
  error: [message: string];
  close: [];
  'manage-tags': [];
}>();

// ── form state ─────────────────────────────────────────────────────────────
const title = ref('');
const description = ref('');
const priorityId = ref<number>();
// null = no due date picked yet; the DatePicker emits undefined on clear,
// coerced back to null at the handler so the model stays DateValue | null
const dueDate = shallowRef<DateValue | null>(null);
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

// the wire format is YYYY-MM-DD; a DateValue's toString() gives exactly that
const dueDateWire = computed(() => dueDate.value?.toString());

const selectedUsers = computed(() =>
  props.users.filter((user) => selectedUsersIds.value.includes(user.id))
);

function handleDueDateChange(value: DateValue | undefined): void {
  dueDate.value = value ?? null;
}

function resetForm(): void {
  title.value = '';
  description.value = '';
  priorityId.value = props.priorities[0]?.id;
  dueDate.value = null;
  selectedTagsIds.value = [];
  selectedUsersIds.value = [];
}

async function handleSubmit(): Promise<void> {
  if (!isSubmittable.value || isSubmitting.value) {
    return;
  }
  isSubmitting.value = true;

  try {
    const eventId = createEventId();
    props.rememberEvent(eventId);
    const body: TaskCreate = {
      columnId: props.columnId,
      title: title.value.trim(),
      description: description.value,
      priorityId: priorityId.value as number,
      eventId,
      ...(dueDateWire.value ? { dueDate: dueDateWire.value } : {}),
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
  fields' v-model bindings, the @submit handler and the props/emits contract
  when you restyle.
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
            <DrawerTitle class="text-xl font-bold">Create a task</DrawerTitle>
            <DrawerDescription class="sr-only">
              Fill in the card's content, then submit to add it to the board.
            </DrawerDescription>

            <FormRoot class="flex flex-col gap-4" @submit.prevent="handleSubmit">
              <FieldRoot name="title" required>
                <FieldLabel class="flex flex-col gap-1 text-lg font-semibold">Title</FieldLabel>
                <input
                  v-model="title"
                  class="w-full rounded-lg border-2 border-border bg-bg p-2 text-text placeholder:text-muted data-[invalid]:border-danger"
                  name="title"
                  placeholder="What needs to be done?"
                  type="text"
                />
                <FieldError match="valueMissing" class="text-sm text-danger">
                  A title is required
                </FieldError>
              </FieldRoot>

              <FieldRoot name="description">
                <FieldLabel class="flex flex-col gap-1 text-lg font-semibold"
                  >Description</FieldLabel
                >
                <textarea
                  v-model="description"
                  class="w-full rounded-lg border-2 border-border bg-bg p-2 text-text placeholder:text-muted"
                  name="description"
                  rows="3"
                />
              </FieldRoot>

              <FieldRoot name="priority">
                <FieldLabel class="flex flex-col gap-1 text-lg font-semibold">Priority</FieldLabel>
                <ComboboxRoot
                  v-bind="priorityId === undefined ? {} : { modelValue: priorityId }"
                  name="priority"
                  @update:model-value="priorityId = $event"
                >
                  <ComboboxAnchor
                    class="flex w-full flex-row items-center gap-1 rounded-lg border-2 border-border bg-bg p-2 focus-within:border-accent"
                  >
                    <ComboboxInput
                      class="min-w-0 flex-1 bg-transparent p-1 text-left text-text outline-none placeholder:text-muted"
                      :display-value="
                        (value: number | undefined) =>
                          priorities.find((priority) => priority.id === value)?.label ?? ''
                      "
                      placeholder="Pick a priority"
                    />
                    <ComboboxTrigger
                      class="flex size-10 shrink-0 items-center justify-center rounded-md text-muted hover:bg-surface"
                      aria-label="Toggle the priority list"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        class="block size-7 shrink-0"
                      >
                        <path d="M0 0h24v24H0z" fill="none" />
                        <path
                          fill="currentColor"
                          d="M6 14q-.825 0-1.412-.587T4 12t.588-1.412T6 10t1.413.588T8 12t-.587 1.413T6 14m6 0q-.825 0-1.412-.587T10 12t.588-1.412T12 10t1.413.588T14 12t-.587 1.413T12 14m6 0q-.825 0-1.412-.587T16 12t.588-1.412T18 10t1.413.588T20 12t-.587 1.413T18 14"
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
                        <ComboboxEmpty class="p-2 text-muted">No priority found.</ComboboxEmpty>
                        <ComboboxItem
                          v-for="priority in priorities"
                          :key="priority.id"
                          :value="priority.id"
                          class="flex cursor-pointer flex-row items-center gap-2 rounded-md p-2 data-[highlighted]:bg-surface"
                        >
                          <span
                            class="size-3 rounded-full"
                            :style="{ backgroundColor: priority.color }"
                          />
                          <span class="flex-1">{{ priority.label }}</span>
                          <ComboboxItemIndicator>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 24 24"
                              class="size-5"
                            >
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
              </FieldRoot>

              <FieldRoot name="due-date">
                <FieldLabel class="flex flex-col gap-1 text-lg font-semibold">Due date</FieldLabel>
                <!-- en-CA formats dates as YYYY-MM-DD: the ISO shape the wire
                format already uses, so the field shows what gets sent -->
                <DatePickerRoot
                  :model-value="dueDate"
                  locale="en-CA"
                  name="due-date"
                  @update:model-value="handleDueDateChange"
                >
                  <DatePickerField
                    v-slot="{ segments }"
                    class="flex w-full flex-row items-center gap-1 rounded-lg border-2 border-border bg-bg p-2 text-text"
                  >
                    <DatePickerInput
                      v-for="segment in segments"
                      :key="segment.part"
                      :part="segment.part"
                      class="rounded-md p-1 text-text outline-none data-[placeholder]:text-muted"
                    >
                      {{ segment.value }}
                    </DatePickerInput>
                    <DatePickerTrigger
                      class="ml-auto flex size-10 shrink-0 items-center justify-center rounded-md text-muted hover:bg-surface"
                      aria-label="Open the calendar"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        class="block size-7 shrink-0"
                      >
                        <path d="M0 0h24v24H0z" fill="none" />
                        <path
                          fill="currentColor"
                          d="M5 22q-.825 0-1.412-.587T3 20V6q0-.825.588-1.412T5 4h1V3q0-.425.288-.712T7 2t.713.288T8 3v1h8V3q0-.425.288-.712T17 2t.713.288T18 3v1h1q.825 0 1.413.588T21 6v4.675q0 .425-.288.713t-.712.287t-.712-.288t-.288-.712V10H5v10h5.8q.425 0 .713.288T11.8 21t-.288.713T10.8 22zm9.463-.462Q13 20.075 13 18t1.463-3.537T18 13t3.538 1.463T23 18t-1.463 3.538T18 23t-3.537-1.463M18.5 17.8v-2.3q0-.2-.15-.35T18 15t-.35.15t-.15.35v2.275q0 .2.075.388t.225.337l1.525 1.525q.15.15.35.15t.35-.15t.15-.35t-.15-.35z"
                        />
                      </svg>
                    </DatePickerTrigger>
                  </DatePickerField>
                  <DatePickerContent
                    class="z-100 rounded-lg border-2 border-border bg-bg p-3 shadow-lg"
                    position="popper"
                    :side-offset="4"
                  >
                    <DatePickerCalendar v-slot="{ weekDays, grid }">
                      <DatePickerHeader class="mb-2 flex flex-row items-center justify-between">
                        <DatePickerPrev
                          class="flex size-10 items-center justify-center rounded-md hover:bg-surface"
                          aria-label="Previous month"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            class="size-7"
                          >
                            <path d="M0 0h24v24H0z" fill="none" />
                            <path
                              fill="currentColor"
                              d="m14.077 20.977l-8.5-8.5c-.16-.16-.24-.354-.24-.577s.08-.416.24-.577l8.5-8.5c.354-.333.75-.5 1.192-.5s.817.165 1.173.495c.382.356.573.75.573 1.183s-.19.827-.573 1.183L9.354 11.1c-.16.16-.24.354-.24.577s.08.416.24.577l6.462 6.461c.355.333.533.722.533 1.165s-.178.84-.533 1.196c-.356.356-.75.534-1.183.534s-.827-.178-1.183-.533z"
                            />
                          </svg>
                        </DatePickerPrev>
                        <DatePickerHeading class="font-bold" />
                        <DatePickerNext
                          class="flex size-10 items-center justify-center rounded-md hover:bg-surface"
                          aria-label="Next month"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            class="size-7"
                          >
                            <path d="M0 0h24v24H0z" fill="none" />
                            <path
                              fill="currentColor"
                              d="M9.923 20.977l8.5-8.5c.16-.16.24-.354.24-.577s-.08-.416-.24-.577l-8.5-8.5c-.354-.333-.75-.5-1.192-.5s-.817.165-1.173.495c-.382.356-.573.75-.573 1.183s.19.827.573 1.183L14.646 11.1c.16.16.24.354.24.577s-.08.416-.24.577l-6.462 6.461c-.355.333-.533.722-.533 1.165s.178.84.533 1.196c.356.356.75.534 1.183.534s.827-.178 1.183-.533z"
                            />
                          </svg>
                        </DatePickerNext>
                      </DatePickerHeader>
                      <DatePickerGrid v-for="month in grid" :key="month.value.toString()">
                        <DatePickerGridHead>
                          <DatePickerGridRow>
                            <DatePickerHeadCell
                              v-for="day in weekDays"
                              :key="day"
                              class="w-9 text-center text-xs font-bold text-muted"
                            >
                              {{ day }}
                            </DatePickerHeadCell>
                          </DatePickerGridRow>
                        </DatePickerGridHead>
                        <DatePickerGridBody>
                          <DatePickerGridRow v-for="(weekDates, index) in month.rows" :key="index">
                            <DatePickerCell
                              v-for="weekDate in weekDates"
                              :key="weekDate.toString()"
                              :date="weekDate"
                              class="relative"
                            >
                              <DatePickerCellTrigger
                                :day="weekDate"
                                :month="month.value"
                                class="flex size-9 items-center justify-center rounded-md text-sm outline-none data-[disabled]:opacity-40 data-[highlighted]:bg-surface data-[selected]:bg-accent-fill data-[selected]:text-on-accent data-[today]:font-bold"
                              />
                            </DatePickerCell>
                          </DatePickerGridRow>
                        </DatePickerGridBody>
                      </DatePickerGrid>
                    </DatePickerCalendar>
                  </DatePickerContent>
                </DatePickerRoot>
              </FieldRoot>

              <FieldRoot name="tags">
                <div class="flex flex-row items-center justify-between">
                  <FieldLabel class="text-lg font-semibold">Tags</FieldLabel>
                  <button
                    type="button"
                    class="text-sm font-semibold text-accent hover:underline"
                    @click="emit('manage-tags')"
                  >
                    Manage
                  </button>
                </div>
                <div class="flex flex-row flex-wrap gap-2">
                  <button
                    v-for="tag in tags"
                    :key="tag.id"
                    type="button"
                    class="flex flex-row items-center gap-1 rounded-lg border-2 px-2 py-1"
                    :class="selectedTagsIds.includes(tag.id) ? 'font-bold' : 'border-border'"
                    :style="
                      selectedTagsIds.includes(tag.id)
                        ? {
                            color: tag.color,
                            borderColor: tag.color,
                            backgroundColor: `color-mix(in srgb, ${tag.color} 20%, transparent)`,
                          }
                        : {}
                    "
                    @click="
                      selectedTagsIds = selectedTagsIds.includes(tag.id)
                        ? selectedTagsIds.filter((id) => id !== tag.id)
                        : [...selectedTagsIds, tag.id]
                    "
                  >
                    {{ tag.label }}
                  </button>
                </div>
              </FieldRoot>

              <FieldRoot name="assignees">
                <FieldLabel class="flex flex-col gap-1 text-lg font-semibold">Assignees</FieldLabel>
                <ComboboxRoot v-model="selectedUsersIds" multiple name="assignees">
                  <ComboboxAnchor
                    class="flex w-full flex-row items-center gap-1 rounded-lg border-2 border-border bg-bg p-2 focus-within:border-accent"
                  >
                    <div v-if="selectedUsers.length > 0" class="flex shrink-0 flex-row -space-x-2">
                      <AvatarRoot
                        v-for="user in selectedUsers"
                        :key="user.id"
                        class="relative flex size-8 shrink-0 overflow-hidden rounded-full border-2 border-surface bg-subtle"
                      >
                        <AvatarImage :src="user.avatar" alt="" class="size-full object-cover" />
                        <AvatarFallback
                          class="flex size-full items-center justify-center bg-subtle text-xs font-bold text-text"
                        >
                          {{ user.name.slice(0, 2) }}
                        </AvatarFallback>
                      </AvatarRoot>
                    </div>
                    <ComboboxInput
                      class="min-w-0 flex-1 bg-transparent p-1 text-left text-text outline-none placeholder:text-muted"
                      :display-value="() => ''"
                      placeholder="Pick assignees"
                    />
                    <ComboboxTrigger
                      class="flex size-10 shrink-0 items-center justify-center rounded-md text-muted hover:bg-surface"
                      aria-label="Toggle the assignees list"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        class="block size-7 shrink-0"
                      >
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
                          <AvatarRoot
                            class="relative flex size-8 shrink-0 overflow-hidden rounded-full border-2 border-surface bg-subtle"
                          >
                            <AvatarImage :src="user.avatar" alt="" class="size-full object-cover" />
                            <AvatarFallback
                              class="flex size-full items-center justify-center bg-subtle text-xs font-bold"
                            >
                              {{ user.name.slice(0, 2) }}
                            </AvatarFallback>
                          </AvatarRoot>
                          <span class="flex-1">{{ user.name }}</span>
                          <ComboboxItemIndicator>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 24 24"
                              class="size-5"
                            >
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
              </FieldRoot>

              <button
                :disabled="!isSubmittable || isSubmitting"
                class="rounded-lg border-2 border-accent bg-accent-fill p-3 text-lg font-bold text-on-accent disabled:opacity-50"
                type="submit"
              >
                {{ isSubmitting ? 'Creating…' : 'Create' }}
              </button>
            </FormRoot>
          </DrawerContent>
        </DrawerViewport>
      </DrawerPortal>
    </DrawerVirtualKeyboardProvider>
  </DrawerRoot>
</template>

<style>
/* Drawer slide: the swipe offset rides on `transform` while the enter/exit
keyframes use the independent `translate` property so the two compose
instead of clobbering each other (reka-ui drawer docs pattern).
Mobile only: on md+ the sheet is a centered modal and just fades. */
@media (width < 48rem) {
  .drawer-sheet {
    transform: translateY(var(--drawer-swipe-movement-y, 0px));
    transition: transform 450ms cubic-bezier(0.32, 0.72, 0, 1);
  }

  .drawer-sheet[data-state='open'] {
    animation: drawer-slide-in 450ms cubic-bezier(0.32, 0.72, 0, 1);
  }

  .drawer-sheet[data-state='closed'] {
    animation: drawer-slide-out 450ms cubic-bezier(0.32, 0.72, 0, 1);
  }

  .drawer-sheet[data-swiping] {
    transition-duration: 0ms;
  }
}

@media (width >= 48rem) {
  .drawer-sheet[data-state='open'] {
    animation: drawer-modal-in 200ms ease-out;
  }

  .drawer-sheet[data-state='closed'] {
    animation: drawer-modal-out 150ms ease-in;
  }
}

@keyframes drawer-slide-in {
  from {
    translate: 0 100%;
  }
}

@keyframes drawer-slide-out {
  to {
    translate: 0 100%;
  }
}

@keyframes drawer-modal-in {
  from {
    opacity: 0;
    scale: 0.96;
  }
}

@keyframes drawer-modal-out {
  to {
    opacity: 0;
    scale: 0.96;
  }
}
</style>
