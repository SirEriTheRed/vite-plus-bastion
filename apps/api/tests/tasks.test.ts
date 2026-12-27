// SPDX-FileCopyrightText: 2026 EriTheRed aka Azelann Borde <azelann.borde@gmail.com>
//
// SPDX-License-Identifier: MIT

import type { FastifyInstance } from 'fastify';
import { describe, expect, it } from 'vitest';

import { buildApp } from '../src/bootstrap/app.js';
import { createDatabase } from '../src/shared/infrastructure/create-database.js';

try {
  process.loadEnvFile();
} catch {
  // no .env (CI provides DATABASE_URL itself from step 4.5 on)
}

const databaseUrl = process.env['DATABASE_URL'];

// 0003 is not applied everywhere this suite runs: a dev database that has
// not migrated yet simply skips these tests. CI runs db:migrate before the
// suite, which is where the migration normally executes.
async function hasTasksMigration(url: string): Promise<boolean> {
  const pool = createDatabase(url);
  try {
    const result = await pool.query(
      "select 1 from schema_migrations where filename = '0003_realtime.sql'"
    );
    return result.rows.length > 0;
  } catch {
    return false;
  } finally {
    await pool.end();
  }
}

const isTasksSchemaReady = databaseUrl !== undefined && (await hasTasksMigration(databaseUrl));

function createTestApp(): FastifyInstance {
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not set');
  }
  return buildApp({ database: createDatabase(databaseUrl) });
}

function getSingleRow<T>(result: { rows: T[] }): T {
  const row = result.rows[0];
  if (!row) {
    throw new Error('fixture insert returned no row');
  }
  return row;
}

interface TasksFixture {
  projectId: number;
  columnId: number;
  taskId: number;
  subTaskId: number;
}

// One project / column / task / sub-task — enough for every read endpoint.
async function createTasksFixture(app: FastifyInstance): Promise<TasksFixture> {
  const project = getSingleRow(
    await app.database.query<{ id: number }>(
      'insert into "projects" ("title") values ($1) returning "id"',
      ['e2e-board']
    )
  );

  const column = getSingleRow(
    await app.database.query<{ id: number }>(
      'insert into "project_columns" ("project_id", "title", "position") values ($1, $2, $3) returning "id"',
      [project.id, 'Todo', 1]
    )
  );

  const task = getSingleRow(
    await app.database.query<{ id: number }>(
      'insert into "tasks" ("column_id", "priority_id", "title", "description", "due_date", "tags_ids", "attributed_users_ids", "position") values ($1, 1, $2, $3, $4, $5, $6, $7) returning "id"',
      [
        column.id,
        'e2e-task',
        'written by the e2e test',
        '2026-12-08',
        '{2}',
        '{"user-1","user-2"}',
        '000001000000000',
      ]
    )
  );

  const subTask = getSingleRow(
    await app.database.query<{ id: number }>(
      'insert into "sub_tasks" ("task_id", "text") values ($1, $2) returning "id"',
      [task.id, 'buy bread']
    )
  );

  return { projectId: project.id, columnId: column.id, taskId: task.id, subTaskId: subTask.id };
}

// Deleting the project cascades to its columns, tasks and sub-tasks.
async function deleteTasksFixture(app: FastifyInstance, projectId: number): Promise<void> {
  await app.database.query('delete from "projects" where "id" = $1', [projectId]);
}

function buildExpectedTask(fixture: TasksFixture) {
  return {
    id: fixture.taskId,
    title: 'e2e-task',
    priorityId: 1,
    description: 'written by the e2e test',
    dueDate: '2026-12-08',
    tagsIds: [2],
    attributedUsersIds: ['user-1', 'user-2'],
    subTasksIds: [fixture.subTaskId],
  };
}

describe.skipIf(!isTasksSchemaReady)('tasks read endpoints', () => {
  it('lists the three MoSCoW priorities', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    const response = await app.inject({ method: 'GET', url: '/api/priorities' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toStrictEqual([
      { id: expect.any(Number), label: 'Must', color: '#dc2626' },
      { id: expect.any(Number), label: 'Should', color: '#d97706' },
      { id: expect.any(Number), label: 'Could', color: '#2563eb' },
    ]);

    await app.close();
  });

  // runs before the fixture tests below, which create data and clean it up
  it('starts with an empty board', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    const tags = await app.inject({ method: 'GET', url: '/api/tags' });
    const subTasks = await app.inject({ method: 'GET', url: '/api/sub-tasks' });
    const projects = await app.inject({ method: 'GET', url: '/api/projects' });

    expect(tags.json()).toStrictEqual([]);
    expect(subTasks.json()).toStrictEqual([]);
    expect(projects.json()).toStrictEqual([]);

    await app.close();
  });

  it('serves a project with its columns and tasks in the contract shape', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    let fixture: TasksFixture | undefined;
    try {
      fixture = await createTasksFixture(app);

      const projects = await app.inject({ method: 'GET', url: '/api/projects' });

      expect(projects.statusCode).toBe(200);
      expect(projects.json()).toStrictEqual([
        {
          id: fixture.projectId,
          title: 'e2e-board',
          columns: [{ title: 'Todo', tasks: [buildExpectedTask(fixture)] }],
        },
      ]);

      const columns = await app.inject({
        method: 'GET',
        url: `/api/project-columns?project_id=${String(fixture.projectId)}`,
      });

      expect(columns.json()).toStrictEqual([
        { title: 'Todo', tasks: [buildExpectedTask(fixture)] },
      ]);

      const missingProject = await app.inject({ method: 'GET', url: '/api/project-columns' });

      expect(missingProject.statusCode).toBe(400);
    } finally {
      if (fixture) {
        await deleteTasksFixture(app, fixture.projectId);
      }
      await app.close();
    }
  });

  it('filters tasks by column id', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    let fixture: TasksFixture | undefined;
    try {
      fixture = await createTasksFixture(app);
      const expectedTask = buildExpectedTask(fixture);

      const filteredTasks = await app.inject({
        method: 'GET',
        url: `/api/tasks?column_id=${String(fixture.columnId)}`,
      });

      expect(filteredTasks.json()).toStrictEqual([expectedTask]);

      const allTasks = await app.inject({ method: 'GET', url: '/api/tasks' });

      expect(allTasks.json()).toContainEqual(expectedTask);

      const invalidColumn = await app.inject({ method: 'GET', url: '/api/tasks?column_id=abc' });

      expect(invalidColumn.statusCode).toBe(400);
    } finally {
      if (fixture) {
        await deleteTasksFixture(app, fixture.projectId);
      }
      await app.close();
    }
  });

  it('lists the sub-tasks of the board', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    let fixture: TasksFixture | undefined;
    try {
      fixture = await createTasksFixture(app);

      const subTasks = await app.inject({ method: 'GET', url: '/api/sub-tasks' });

      expect(subTasks.json()).toStrictEqual([
        { id: fixture.subTaskId, text: 'buy bread', done: false },
      ]);
    } finally {
      if (fixture) {
        await deleteTasksFixture(app, fixture.projectId);
      }
      await app.close();
    }
  });
});
