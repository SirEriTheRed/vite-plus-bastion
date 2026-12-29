// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import type { Task, TaskColumn } from '@vite-bastion/contracts';
import { describe, expect, it } from 'vitest';

import {
  applyTaskContent,
  applyTaskMove,
  resolveColumnMove,
  resolveTaskMove,
  snapshotBoard,
} from '../services/board-state';

function buildTask(id: number, position: string): Task {
  return { id, title: `Task ${id}`, priorityId: 1, description: '', position };
}

function buildColumn(id: number, tasks: Task[]): TaskColumn {
  return { id, title: `Column ${id}`, position: id, tasks };
}

describe(resolveTaskMove, () => {
  it('locates a reorder inside one column', () => {
    expect.hasAssertions();

    const before = [buildColumn(1, [buildTask(1, 'a'), buildTask(2, 'b'), buildTask(3, 'c')])];
    const after = [buildColumn(1, [buildTask(1, 'a'), buildTask(3, 'c'), buildTask(2, 'b')])];

    expect(
      resolveTaskMove(snapshotBoard(before), snapshotBoard(after), 1, { oldIndex: 1 })
    ).toStrictEqual({
      taskId: 2,
      columnId: 1,
      afterId: 3,
    });
  });

  it('locates a task dragged into another column', () => {
    expect.hasAssertions();

    const before = [
      buildColumn(1, [buildTask(1, 'a'), buildTask(2, 'b')]),
      buildColumn(2, [buildTask(3, 'c')]),
    ];
    const after = [
      buildColumn(1, [buildTask(2, 'b')]),
      buildColumn(2, [buildTask(3, 'c'), buildTask(1, 'a')]),
    ];

    expect(
      resolveTaskMove(snapshotBoard(before), snapshotBoard(after), 1, { oldIndex: 0 })
    ).toStrictEqual({
      taskId: 1,
      columnId: 2,
      afterId: 3,
    });
  });

  it('regression: names the dragged card, not the neighbour it slid past', () => {
    expect.hasAssertions();

    // Todo -> Backlog drop-at-end with one card crossed in flat order: a
    // before/after diff alone cannot tell card 1 from card 2 — oldIndex can
    const before = [
      buildColumn(2, [buildTask(6, 'a'), buildTask(2, 'b')]),
      buildColumn(1, [buildTask(7, 'c'), buildTask(1, 'd')]),
    ];
    const after = [
      buildColumn(2, [buildTask(6, 'a'), buildTask(2, 'b'), buildTask(1, 'd')]),
      buildColumn(1, [buildTask(7, 'c')]),
    ];

    expect(
      resolveTaskMove(snapshotBoard(before), snapshotBoard(after), 1, { oldIndex: 1 })
    ).toStrictEqual({
      taskId: 1,
      columnId: 2,
      afterId: 2,
    });
  });

  it('sends no move when the dragged slot no longer resolves', () => {
    expect.hasAssertions();

    const board = [buildColumn(1, [buildTask(1, 'a'), buildTask(2, 'b')])];

    expect(
      resolveTaskMove(snapshotBoard(board), snapshotBoard(board), 1, { oldIndex: null })
    ).toBeUndefined();
    expect(
      resolveTaskMove(snapshotBoard(board), snapshotBoard(board), 1, { oldIndex: undefined })
    ).toBeUndefined();
    expect(
      resolveTaskMove(snapshotBoard(board), snapshotBoard(board), 99, { oldIndex: 0 })
    ).toBeUndefined();
  });
});

describe(resolveColumnMove, () => {
  it('locates a column drag and names the column above it', () => {
    expect.hasAssertions();

    const before = [buildColumn(1, []), buildColumn(2, []), buildColumn(3, [])];
    const after = [buildColumn(2, []), buildColumn(1, []), buildColumn(3, [])];

    expect(
      resolveColumnMove(snapshotBoard(before), snapshotBoard(after), { oldIndex: 0 })
    ).toStrictEqual({
      columnId: 1,
      afterId: 2,
    });
  });

  it('sends no move when the columns keep their order', () => {
    expect.hasAssertions();

    const board = [buildColumn(1, []), buildColumn(2, [])];

    expect(
      resolveColumnMove(snapshotBoard(board), snapshotBoard(board), { oldIndex: 0 })
    ).toBeUndefined();
  });
});

describe(applyTaskContent, () => {
  it('replaces the content of the matching card', () => {
    expect.hasAssertions();

    const columns = [
      buildColumn(1, [buildTask(1, 'a'), buildTask(2, 'b')]),
      buildColumn(2, [buildTask(3, 'c')]),
    ];

    const updated = applyTaskContent(columns, {
      id: 2,
      title: 'edited',
      priorityId: 3,
      description: 'new',
    });

    expect(updated[0]?.tasks[1]?.title).toBe('edited');
    expect(updated[0]?.tasks[1]?.priorityId).toBe(3);
    expect(updated[0]?.tasks[1]?.description).toBe('new');
    expect(updated[0]?.tasks[0]?.title).toBe('Task 1');
    expect(updated[1]?.tasks[0]?.title).toBe('Task 3');
  });

  it('leaves the board alone when the task is unknown', () => {
    expect.hasAssertions();

    const columns = [buildColumn(1, [buildTask(1, 'a')])];

    const updated = applyTaskContent(columns, {
      id: 99,
      title: 'nope',
      priorityId: 1,
      description: '',
    });

    expect(updated[0]?.tasks[0]?.title).toBe('Task 1');
  });
});

describe(applyTaskMove, () => {
  it('moves the task into the destination ordered by position', () => {
    expect.hasAssertions();

    const columns = [
      buildColumn(1, [buildTask(10, '000000000000010')]),
      buildColumn(2, [buildTask(20, '000000000000010'), buildTask(30, '000000000000030')]),
    ];

    const updated = applyTaskMove(columns, {
      id: 10,
      columnId: 2,
      position: '000000000000020',
    });

    expect(updated[0]?.tasks).toStrictEqual([]);
    expect(updated[1]?.tasks.map((task) => task.id)).toStrictEqual([20, 10, 30]);
    expect(updated[1]?.tasks[1]?.position).toBe('000000000000020');
  });

  it('leaves the board alone when the task is unknown', () => {
    expect.hasAssertions();

    const columns = [buildColumn(1, [buildTask(1, 'a')])];

    expect(applyTaskMove(columns, { id: 99, columnId: 1, position: 'b' })).toBe(columns);
  });
});
