// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: EriTheRed aka Azelann Borde <azelann.borde@gmail.com>
//
// SPDX-License-Identifier: MIT

import type { Selectable } from 'kysely';
import { describe, expect, it } from 'vitest';

import { buildSubTask, buildSubTasksIds, buildTask } from '../src/modules/tasks/mappers.js';
import type { TaskTable } from '../src/shared/infrastructure/db/index.js';

type TaskRow = Selectable<TaskTable>;

function createTaskRow(overrides: Partial<TaskRow> = {}): TaskRow {
  return {
    id: 1,
    columnId: 1,
    priorityId: 2,
    title: 'Buy groceries',
    description: 'Milk, eggs, bread and vegetables',
    dueDate: null,
    tagsIds: [1, 2],
    attributedUsersIds: ['user-1'],
    position: '000001000000000',
    ...overrides,
  };
}

describe(buildTask, () => {
  it('maps a stored row to the contract shape', () => {
    expect.hasAssertions();

    expect(buildTask(createTaskRow(), [4, 5])).toStrictEqual({
      id: 1,
      title: 'Buy groceries',
      priorityId: 2,
      description: 'Milk, eggs, bread and vegetables',
      position: '000001000000000',
      tagsIds: [1, 2],
      attributedUsersIds: ['user-1'],
      subTasksIds: [4, 5],
    });
  });

  it('leaves out the keys that hold no value', () => {
    expect.hasAssertions();

    const task = buildTask(createTaskRow(), []);

    expect(task).not.toHaveProperty('dueDate');
    expect(task).not.toHaveProperty('subTasksIds');
  });

  it('reads the stored date back as the same calendar date', () => {
    expect.hasAssertions();

    const task = buildTask(createTaskRow({ dueDate: new Date(2026, 11, 8) }), []);

    expect(task.dueDate).toBe('2026-12-08');
  });
});

describe(buildSubTask, () => {
  it('keeps only the fields of the contract', () => {
    expect.hasAssertions();

    expect(buildSubTask({ id: 3, taskId: 1, text: 'buy bread', done: true })).toStrictEqual({
      id: 3,
      text: 'buy bread',
      done: true,
    });
  });
});

describe(buildSubTasksIds, () => {
  it('groups the sub-task ids by task', () => {
    expect.hasAssertions();

    expect(
      buildSubTasksIds([
        { id: 1, taskId: 7 },
        { id: 2, taskId: 7 },
        { id: 3, taskId: 8 },
      ])
    ).toStrictEqual(
      new Map([
        [7, [1, 2]],
        [8, [3]],
      ])
    );
  });
});
