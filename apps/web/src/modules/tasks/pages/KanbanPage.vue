<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { VueDraggable } from 'vue-draggable-plus';
import { useRoute } from 'vue-router';

import type {
  Priority,
  Tag,
  Task,
  TaskColumn as TaskColumnData,
  User,
} from '@vite-bastion/contracts';
import ColumnDrawer from '../components/ColumnDrawer.vue';
import CreateTaskModal from '../components/CreateTaskModal.vue';
import TagsDrawer from '../components/TagsDrawer.vue';
import TaskColumn from '../components/TaskColumn.vue';
import TaskEditDrawer from '../components/TaskEditDrawer.vue';
import { useBoardSync } from '../composables/use-board-sync';
import type { BoardChangeEvent } from '../composables/use-board-sync';
import {
  applyTaskContent,
  applyTaskMove,
  resolveColumnMove,
  resolveTaskMove,
  snapshotBoard,
} from '../services/board-state';
import type { BoardSnapshot, DragEndEvent } from '../services/board-state';
import { createEventId } from '../services/event-id';
import { fetchPriorities } from '../services/priorities-api.service';
import {
  deleteProjectColumn,
  updateProjectColumnPosition,
} from '../services/project-columns-api.service';
import { fetchProjectById } from '../services/projects-api.service';
import { fetchTags } from '../services/tags-api.service';
import { deleteTask, updateTaskContent, updateTaskPosition } from '../services/tasks-api.service';

const DEFAULT_PROJECT_ID = 1;
const route = useRoute();
// The board follows ?project=<id>: the switcher changes the query, this
// refetches the board and re-subscribes realtime to the new project.
const projectId = ref(DEFAULT_PROJECT_ID);
const columns = ref<TaskColumnData[]>([]);

function readProjectId(): void {
  const query = Number(route.query['project']);
  projectId.value = Number.isInteger(query) && query > 0 ? query : DEFAULT_PROJECT_ID;
}

function fetchBoard(): void {
  fetchProjectById(projectId.value)
    .then((project) => {
      columns.value = project.columns;
    })
    .catch(() => {
      // placeholder data may be missing; the board stays empty
    });
}

interface BoardSync {
  close: () => void;
  rememberEvent: (eventId: string) => void;
}

let boardSync: BoardSync | undefined;
// The board as it stood when a drag started: the diff against the post-drag
// board is what tells us which single item the user relocated.
let taskSnapshot: BoardSnapshot | undefined;
let columnSnapshot: BoardSnapshot | undefined;

function handleRemoteChange(change: BoardChangeEvent): void {
  if (change.entity === 'tasks' && change.op === 'delete') {
    columns.value = columns.value.map((column) => ({
      ...column,
      tasks: column.tasks.filter((task) => task.id !== change.id),
    }));
    return;
  }
  if (change.entity === 'tasks' && change.op === 'update') {
    const to = change.to;
    // an update's payload carries the whole row: apply the content fields,
    // then the placement — both are idempotent whatever the change was
    if (to && typeof to.title === 'string') {
      columns.value = applyTaskContent(columns.value, {
        id: change.id,
        title: to.title,
        priorityId: to.priorityId ?? 0,
        description: to.description ?? '',
        ...(to.dueDate ? { dueDate: to.dueDate } : {}),
        ...(to.tagsIds ? { tagsIds: to.tagsIds } : {}),
        ...(to.attributedUsersIds ? { attributedUsersIds: to.attributedUsersIds } : {}),
      });
    }
    if (to && typeof to.columnId === 'number' && typeof to.position === 'string') {
      columns.value = applyTaskMove(columns.value, {
        id: change.id,
        columnId: to.columnId,
        position: to.position,
      });
    }
    return;
  }
  // inserts and everything else: the full refetch stays correct whatever the
  // payload carries, and the event-id dedupe keeps it to one refetch per move
  if (change.entity === 'tags') {
    refreshTags();
    return;
  }
  fetchBoard();
}

function handleTaskDragStart(): void {
  taskSnapshot = snapshotBoard(columns.value);
}

async function handleTaskDragEnd(sourceColumnId: number, event: DragEndEvent): Promise<void> {
  await nextTick();
  const before = taskSnapshot;
  taskSnapshot = undefined;
  if (!before) {
    return;
  }
  const move = resolveTaskMove(before, snapshotBoard(columns.value), sourceColumnId, event);
  if (!move) {
    return;
  }
  const eventId = createEventId();
  // remembered before the request: the echo can beat the response
  boardSync?.rememberEvent(eventId);
  updateTaskPosition(move.taskId, {
    columnId: move.columnId,
    afterId: move.afterId,
    eventId,
  }).catch(() => {
    // the server refused the move: its state wins over the local drag
    fetchBoard();
  });
}

function handleColumnDragStart(): void {
  columnSnapshot = snapshotBoard(columns.value);
}

async function handleColumnDragEnd(event: DragEndEvent): Promise<void> {
  await nextTick();
  const before = columnSnapshot;
  columnSnapshot = undefined;
  if (!before) {
    return;
  }
  const move = resolveColumnMove(before, snapshotBoard(columns.value), event);
  if (!move) {
    return;
  }
  const eventId = createEventId();
  boardSync?.rememberEvent(eventId);
  updateProjectColumnPosition(move.columnId, {
    projectId: projectId.value,
    afterId: move.afterId,
    eventId,
  }).catch(() => {
    fetchBoard();
  });
}

// ── create-task modal ──────────────────────────────────────────────────────
const isCreateModalOpen = ref(false);
const createModalColumnId = ref<number | null>(null);
const priorities = ref<Priority[]>([]);
const tags = ref<Tag[]>([]);
const users = ref<User[]>([]);

function handleAddTask(columnId: number): void {
  createModalColumnId.value = columnId;
  isCreateModalOpen.value = true;
  // the pickers' data is tiny and cacheable; load it when the modal opens
  if (priorities.value.length === 0) {
    fetchPriorities()
      .then((list) => (priorities.value = list))
      .catch(() => {});
  }
  if (tags.value.length === 0) {
    fetchTags()
      .then((list) => (tags.value = list))
      .catch(() => {});
  }
  if (users.value.length === 0) {
    fetchProjectById(projectId.value)
      .then((project) => (users.value = project?.members ?? []))
      .catch(() => {});
  }
}

function handleTaskCreated(createdTask: Task): void {
  isCreateModalOpen.value = false;
  // the server's response carries the card; the socket echo of our own insert
  // is skipped by the remembered eventId, so we add it ourselves here
  const targetColumnId = createModalColumnId.value;
  if (targetColumnId === null) {
    return;
  }
  columns.value = columns.value.map((column) =>
    column.id === targetColumnId ? { ...column, tasks: [...column.tasks, createdTask] } : column
  );
}

// ── edit-task drawer ───────────────────────────────────────────────────────
const isEditDrawerOpen = ref(false);
const editedTaskId = ref<number | null>(null);

const editedTask = computed(() =>
  editedTaskId.value === null ? undefined : findTaskById(editedTaskId.value)
);

function findTaskById(taskId: number): Task | undefined {
  for (const column of columns.value) {
    const task = column.tasks.find((candidate) => candidate.id === taskId);
    if (task) {
      return task;
    }
  }
  return undefined;
}

function handleEditTask(taskId: number): void {
  editedTaskId.value = taskId;
  isEditDrawerOpen.value = true;
  // same picker data as the create modal, loaded on first use
  if (priorities.value.length === 0) {
    fetchPriorities()
      .then((list) => (priorities.value = list))
      .catch(() => {});
  }
  if (tags.value.length === 0) {
    fetchTags()
      .then((list) => (tags.value = list))
      .catch(() => {});
  }
  if (users.value.length === 0) {
    fetchProjectById(projectId.value)
      .then((project) => (users.value = project?.members ?? []))
      .catch(() => {});
  }
}

function handleTaskSaved(updatedTask: Task): void {
  isEditDrawerOpen.value = false;
  // replace the card in place: the socket echo of our own update is skipped
  // by the remembered eventId, so the response is the only source
  columns.value = columns.value.map((column) => ({
    ...column,
    tasks: column.tasks.map((task) => (task.id === updatedTask.id ? updatedTask : task)),
  }));
}

function handleDeleteTask(taskId: number): void {
  const eventId = createEventId();
  boardSync?.rememberEvent(eventId);
  columns.value = columns.value.map((column) => ({
    ...column,
    tasks: column.tasks.filter((task) => task.id !== taskId),
  }));
  deleteTask(taskId, eventId).catch(() => {
    // the server refused: its state wins over the optimistic removal
    fetchBoard();
  });
}

// ── tag management ─────────────────────────────────────────────────────────
const isTagsDrawerOpen = ref(false);

function refreshTags(): void {
  // a delete also rewrites tasks.tags_ids server-side: refetch both so the
  // pickers and the cards agree with the database
  fetchTags()
    .then((list) => (tags.value = list))
    .catch(() => {});
  fetchBoard();
}

async function handleTagCreated(tag: Tag): Promise<void> {
  fetchTags()
    .then((list) => (tags.value = list))
    .catch(() => {});
  const task = editedTask.value;
  if (!isEditDrawerOpen.value || task === undefined) {
    return;
  }
  // a tag created from the task's own Manage goes straight onto that task
  const eventId = createEventId();
  boardSync?.rememberEvent(eventId);
  const updated = await updateTaskContent(task.id, {
    title: task.title,
    description: task.description,
    priorityId: task.priorityId,
    eventId,
    tagsIds: [...(task.tagsIds ?? []), tag.id],
    ...(task.dueDate ? { dueDate: task.dueDate } : {}),
    ...(task.attributedUsersIds ? { attributedUsersIds: task.attributedUsersIds } : {}),
  }).catch(() => undefined);
  if (updated === undefined) {
    return;
  }
  columns.value = columns.value.map((column) => ({
    ...column,
    tasks: column.tasks.map((item) => (item.id === updated.id ? updated : item)),
  }));
}

// ── create/rename/delete column ───────────────────────────────────────────
const isColumnDrawerOpen = ref(false);
const renamedColumnId = ref<number | null>(null);

const renamedColumn = computed(() =>
  renamedColumnId.value === null
    ? undefined
    : columns.value.find((column) => column.id === renamedColumnId.value)
);

function handleAddColumn(): void {
  renamedColumnId.value = null;
  isColumnDrawerOpen.value = true;
}

function handleEditColumn(columnId: number): void {
  renamedColumnId.value = columnId;
  isColumnDrawerOpen.value = true;
}

function handleColumnSaved(): void {
  isColumnDrawerOpen.value = false;
  // the socket echo of our own insert/update is skipped by the remembered
  // eventId, so the local state is refreshed from the server's truth
  fetchBoard();
}

function handleDeleteColumn(columnId: number): void {
  const eventId = createEventId();
  boardSync?.rememberEvent(eventId);
  columns.value = columns.value.filter((column) => column.id !== columnId);
  deleteProjectColumn(columnId, eventId).catch(() => {
    // the server refused: its state wins over the optimistic removal
    fetchBoard();
  });
}

// every (re)connect refetches the whole board: notifications sent while the
// socket was down were not queued, the refetch is what closes the gap
function startBoardSync(): void {
  boardSync?.close();
  boardSync = useBoardSync({
    projectId: projectId.value,
    onReconnect: fetchBoard,
    onEvent: handleRemoteChange,
  });
}

onMounted(() => {
  readProjectId();
  fetchBoard();
  // the card chips resolve from this list, so it must exist before the first
  // render of the columns; realtime refreshes it on every tag change
  fetchTags()
    .then((list) => (tags.value = list))
    .catch(() => {
      // the board may run without an api yet; chips stay hidden
    });
  startBoardSync();
});

// A project switch empties the board first: a failed fetch must not leave the
// previous project's columns on screen under the new project's name.
watch(
  () => route.query['project'],
  () => {
    readProjectId();
    columns.value = [];
    // the cached member list belongs to the previous board: reload it on next open
    users.value = [];
    fetchBoard();
    startBoardSync();
  }
);

onUnmounted(() => {
  boardSync?.close();
});
</script>

<template>
  <div class="flex h-fit w-full flex-col gap-4 overflow-scroll p-6 md:flex-row">
    <VueDraggable
      v-model="columns"
      class="flex h-fit shrink-0 flex-col gap-4 md:flex-row"
      :animation="150"
      :force-fallback="true"
      fallback-class="is-dragged"
      ghostClass="ghost"
      easing="ease-in-out"
      tag="div"
      @start="handleColumnDragStart"
      @end="handleColumnDragEnd"
    >
      <TaskColumn
        v-for="column in columns"
        :key="column.id"
        :column="column"
        :tags="tags"
        :priorities="priorities"
        @drag-start="handleTaskDragStart"
        @drag-end="handleTaskDragEnd(column.id, $event)"
        @add-task="handleAddTask(column.id)"
        @edit-column="handleEditColumn(column.id)"
        @delete-column="handleDeleteColumn(column.id)"
        @edit-task="handleEditTask"
        @delete-task="handleDeleteTask"
      />
    </VueDraggable>
    <button
      class="flex shrink-0 flex-row items-center justify-center gap-2 text-lg font-bold whitespace-nowrap text-muted hover:text-text md:self-start md:pt-[22px]"
      type="button"
      aria-label="Add a column"
      @pointerdown.stop
      @click="handleAddColumn"
    >
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="size-8">
        <path d="M0 0h24v24H0z" fill="none" />
        <path
          fill="currentColor"
          d="M11 13H6q-.425 0-.712-.288T5 12t.288-.712T6 11h5V6q0-.425.288-.712T12 5t.713.288T13 6v5h5q.425 0 .713.288T19 12t-.288.713T18 13h-5v5q0 .425-.288.713T12 19t-.712-.288T11 18z"
        />
      </svg>
      Add a column
    </button>
  </div>
  <CreateTaskModal
    :open="isCreateModalOpen"
    :column-id="createModalColumnId ?? columns[0]?.id ?? 0"
    :priorities="priorities"
    :tags="tags"
    :users="users"
    :remember-event="boardSync?.rememberEvent ?? (() => {})"
    @created="handleTaskCreated"
    @error="isCreateModalOpen = false"
    @close="isCreateModalOpen = false"
    @manage-tags="isTagsDrawerOpen = true"
  />
  <ColumnDrawer
    :open="isColumnDrawerOpen"
    :project-id="projectId"
    :column="renamedColumn"
    :submit-label="renamedColumn === undefined ? 'Create' : 'Rename'"
    :remember-event="boardSync?.rememberEvent ?? (() => {})"
    @saved="handleColumnSaved"
    @error="isColumnDrawerOpen = false"
    @close="isColumnDrawerOpen = false"
  />
  <TaskEditDrawer
    v-if="editedTask !== undefined"
    :open="isEditDrawerOpen"
    :task="editedTask"
    :priorities="priorities"
    :tags="tags"
    :users="users"
    :remember-event="boardSync?.rememberEvent ?? (() => {})"
    @saved="handleTaskSaved"
    @error="isEditDrawerOpen = false"
    @close="isEditDrawerOpen = false"
    @manage-tags="isTagsDrawerOpen = true"
  />
  <TagsDrawer
    :open="isTagsDrawerOpen"
    :tags="tags"
    :remember-event="boardSync?.rememberEvent ?? (() => {})"
    @changed="refreshTags"
    @created="handleTagCreated"
    @close="isTagsDrawerOpen = false"
  />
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
