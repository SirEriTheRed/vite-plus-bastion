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

function isSameOrder(before: number[], after: number[]): boolean {
  return before.length === after.length && before.every((id, index) => id === after[index]);
}

// The one item a single drag relocated: everything else keeps its relative
// order, so dropping the mover from both sequences makes them equal.
function findMoverId(before: number[], after: number[]): number | undefined {
  if (isSameOrder(before, after)) {
    return undefined;
  }
  for (const candidate of before) {
    const restBefore = before.filter((id) => id !== candidate);
    const restAfter = after.filter((id) => id !== candidate);
    if (isSameOrder(restBefore, restAfter)) {
      return candidate;
    }
  }
  return undefined;
}

export function snapshotBoard(columns: TaskColumn[]): BoardSnapshot {
  return columns.map((column) => ({
    id: column.id,
    tasks: column.tasks.map((task) => ({ id: task.id })),
  }));
}

export function findMovedTask(before: BoardSnapshot, after: BoardSnapshot): TaskMove | undefined {
  const beforeIds = before.flatMap((column) => column.tasks.map((task) => task.id));
  const afterIds = after.flatMap((column) => column.tasks.map((task) => task.id));
  const mover = findMoverId(beforeIds, afterIds);
  if (mover === undefined) {
    return undefined;
  }
  const destination = after.find((column) => column.tasks.some((task) => task.id === mover));
  if (!destination) {
    return undefined;
  }
  const index = destination.tasks.findIndex((task) => task.id === mover);
  return {
    taskId: mover,
    columnId: destination.id,
    afterId: index === 0 ? null : (destination.tasks[index - 1]?.id ?? null),
  };
}

export function findMovedColumn(
  before: BoardSnapshot,
  after: BoardSnapshot
): ColumnMove | undefined {
  const mover = findMoverId(
    before.map((column) => column.id),
    after.map((column) => column.id)
  );
  if (mover === undefined) {
    return undefined;
  }
  const index = after.findIndex((column) => column.id === mover);
  return { columnId: mover, afterId: index === 0 ? null : (after[index - 1]?.id ?? null) };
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
