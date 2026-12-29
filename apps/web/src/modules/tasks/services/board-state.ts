// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import type { Task, TaskColumn } from '@vite-bastion/contracts';

// Only ids are needed to locate a move; the board itself supplies the rest.
export type BoardSnapshot = { id: number; tasks: { id: number }[] }[];

export interface TaskMove {
  taskId: number;
  columnId: number;
  afterId: number | null;
}

export interface ColumnMove {
  columnId: number;
  afterId: number | null;
}

export interface TaskPositionPatch {
  id: number;
  columnId: number;
  position: string;
}

// Shape of the Sortable `end` event vue-draggable-plus forwards: `oldIndex`
// names the dragged item's slot in its source list, which is what tells the
// moved item apart from the ones it merely slid past.
export interface DragEndEvent {
  oldIndex: number | null | undefined;
}

function indexOrUndefined(index: number | null | undefined): number | undefined {
  return index ?? undefined;
}

function isSameBoard(before: BoardSnapshot, after: BoardSnapshot): boolean {
  return (
    before.length === after.length &&
    before.every((column, index) => {
      const afterColumn = after[index];
      if (afterColumn?.id !== column.id) {
        return false;
      }
      return (
        column.tasks.length === afterColumn.tasks.length &&
        column.tasks.every((task, taskIndex) => task.id === afterColumn.tasks[taskIndex]?.id)
      );
    })
  );
}

export function snapshotBoard(columns: TaskColumn[]): BoardSnapshot {
  return columns.map((column) => ({
    id: column.id,
    tasks: column.tasks.map((task) => ({ id: task.id })),
  }));
}

// The dragged task is the one at oldIndex in its source column before the
// drag — no diff guessing, since crossing exactly one neighbour in flat
// order makes a before/after diff ambiguous (it names the wrong card).
export function resolveTaskMove(
  before: BoardSnapshot,
  after: BoardSnapshot,
  sourceColumnId: number,
  event: DragEndEvent
): TaskMove | undefined {
  const source = before.find((column) => column.id === sourceColumnId);
  const oldIndex = indexOrUndefined(event.oldIndex);
  const dragged = oldIndex === undefined ? undefined : source?.tasks[oldIndex]?.id;
  if (dragged === undefined) {
    return undefined;
  }
  // the drop left the board untouched: nothing to tell the server
  if (isSameBoard(before, after)) {
    return undefined;
  }
  const destination = after.find((column) => column.tasks.some((task) => task.id === dragged));
  if (!destination) {
    return undefined;
  }
  const index = destination.tasks.findIndex((task) => task.id === dragged);
  return {
    taskId: dragged,
    columnId: destination.id,
    afterId: index === 0 ? null : (destination.tasks[index - 1]?.id ?? null),
  };
}

export function resolveColumnMove(
  before: BoardSnapshot,
  after: BoardSnapshot,
  event: DragEndEvent
): ColumnMove | undefined {
  const oldIndex = indexOrUndefined(event.oldIndex);
  const dragged = oldIndex === undefined ? undefined : before[oldIndex]?.id;
  if (dragged === undefined) {
    return undefined;
  }
  // the drop left the columns in place: nothing to tell the server
  if (isSameBoard(before, after)) {
    return undefined;
  }
  const index = after.findIndex((column) => column.id === dragged);
  if (index === -1) {
    return undefined;
  }
  return { columnId: dragged, afterId: index === 0 ? null : (after[index - 1]?.id ?? null) };
}

// Applies a remote task move: the task joins its destination column ordered by
// the fixed-width position key (lexicographic order is numeric order). An
// unknown task means this board never held it — a reconnect reloads anyway.
// Content fields the trigger's `to` payload carries on a task update. Position
// and column are handled by applyTaskMove; the rest refreshes the card.
export interface TaskContentPatch {
  id: number;
  title: string;
  priorityId: number;
  description: string;
  dueDate?: string;
  tagsIds?: number[];
  attributedUsersIds?: string[];
}

export function applyTaskContent(columns: TaskColumn[], patch: TaskContentPatch): TaskColumn[] {
  return columns.map((column) => ({
    ...column,
    tasks: column.tasks.map((task) => (task.id === patch.id ? { ...task, ...patch } : task)),
  }));
}

export function applyTaskMove(columns: TaskColumn[], move: TaskPositionPatch): TaskColumn[] {
  let moved: Task | undefined;
  const withoutMoved = columns.map((column) => {
    const task = column.tasks.find((candidate) => candidate.id === move.id);
    if (!task) {
      return column;
    }
    moved = task;
    return { ...column, tasks: column.tasks.filter((candidate) => candidate.id !== move.id) };
  });
  if (!moved) {
    return columns;
  }
  const task = moved;
  return withoutMoved.map((column) => {
    if (column.id !== move.columnId) {
      return column;
    }
    const tasks = [...column.tasks, { ...task, position: move.position }];
    tasks.sort((left, right) => left.position.localeCompare(right.position));
    return { ...column, tasks };
  });
}
