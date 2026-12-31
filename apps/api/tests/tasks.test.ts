// SPDX-FileCopyrightText: 2026 EriTheRed aka Azelann Borde <azelann.borde@gmail.com>
//
// SPDX-License-Identifier: MIT

import { randomUUID } from 'node:crypto';

import type { FastifyInstance } from 'fastify';
import { describe, expect, it } from 'vitest';

import { buildApp } from '../src/bootstrap/app.js';
import { createBoardListener } from '../src/modules/realtime/board-listener.js';
import { createDatabase } from '../src/shared/infrastructure/create-database.js';

try {
  process.loadEnvFile();
} catch {
  // no .env (CI provides DATABASE_URL itself from step 4.5 on)
}

const databaseUrl = process.env['DATABASE_URL'];

// Realtime tests need the trigger their migration creates: a dev database
// that has not migrated yet simply skips them. CI runs db:migrate before the
// suite, which is where the migrations normally execute.
async function hasMigration(url: string, filename: string): Promise<boolean> {
  const pool = createDatabase(url);
  try {
    const result = await pool.query('select 1 from schema_migrations where filename = $1', [
      filename,
    ]);
    return result.rows.length > 0;
  } catch {
    return false;
  } finally {
    await pool.end();
  }
}

const isTasksSchemaReady =
  databaseUrl !== undefined && (await hasMigration(databaseUrl, '0003_realtime.sql'));
const isTagsSchemaReady =
  databaseUrl !== undefined && (await hasMigration(databaseUrl, '0004_tags.sql'));
const isDemoBoardSeeded = databaseUrl !== undefined && (await hasDemoBoard(databaseUrl));

// a database carrying the demo seed (local dev) skips the empty-board test;
// CI starts from migrations only, so the board is empty there
async function hasDemoBoard(connectionString: string): Promise<boolean> {
  const pool = createDatabase(connectionString);
  try {
    const result = await pool.query<{ count: string }>(
      'select count(*)::text as count from "projects"'
    );
    return result.rows[0]?.count !== '0';
  } catch {
    return false;
  } finally {
    await pool.end();
  }
}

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

  const columnId = await insertColumn(app, project.id, 'Todo', 1);

  const task = getSingleRow(
    await app.database.query<{ id: number }>(
      'insert into "tasks" ("column_id", "priority_id", "title", "description", "due_date", "tags_ids", "attributed_users_ids", "position") values ($1, 1, $2, $3, $4, $5, $6, $7) returning "id"',
      [
        columnId,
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

  return { projectId: project.id, columnId, taskId: task.id, subTaskId: subTask.id };
}

async function insertColumn(
  app: FastifyInstance,
  projectId: number,
  title: string,
  position: number
): Promise<number> {
  return getSingleRow(
    await app.database.query<{ id: number }>(
      'insert into "project_columns" ("project_id", "title", "position") values ($1, $2, $3) returning "id"',
      [projectId, title, position]
    )
  ).id;
}

function readMessageText(data: Buffer | ArrayBuffer | Buffer[]): string {
  if (Array.isArray(data)) {
    return Buffer.concat(data).toString();
  }
  if (data instanceof ArrayBuffer) {
    return Buffer.from(data).toString();
  }
  return data.toString();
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
    position: '000001000000000',
    dueDate: '2026-12-08',
    tagsIds: [2],
    attributedUsersIds: ['user-1', 'user-2'],
    subTasksIds: [fixture.subTaskId],
  };
}

describe.skipIf(!isTasksSchemaReady)('tasks endpoints', () => {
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

  // runs before the fixture tests below, which create data and clean it up.
  // skipped when the local database carries the demo seed (CI starts empty)
  it.skipIf(isDemoBoardSeeded)('starts with an empty board', async () => {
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
      // toContainMatch keeps the strict shape check while tolerating the
      // demo seed project on a local database (CI starts empty)
      expect(projects.json()).toContainEqual({
        id: fixture.projectId,
        title: 'e2e-board',
        columns: [
          {
            id: fixture.columnId,
            title: 'Todo',
            position: 1,
            tasks: [buildExpectedTask(fixture)],
          },
        ],
        members: [],
      });

      const columns = await app.inject({
        method: 'GET',
        url: `/api/project-columns?project_id=${String(fixture.projectId)}`,
      });

      expect(columns.json()).toStrictEqual([
        { id: fixture.columnId, title: 'Todo', position: 1, tasks: [buildExpectedTask(fixture)] },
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

  it('creates a task, lands it last in the column and broadcasts the insert', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    let fixture: TasksFixture | undefined;
    let listener: ReturnType<typeof createBoardListener> | undefined;
    try {
      fixture = await createTasksFixture(app);
      listener = createBoardListener(app.database, app.log);
      await listener.ready;
      await app.ready();
      const socket = await app.injectWS(`/api/ws?project=${String(fixture.projectId)}`);
      const eventId = randomUUID();
      const received = new Promise<string>((resolve) => {
        socket.on('message', (data) => {
          const text = readMessageText(data);
          if (text.includes(eventId)) {
            resolve(text);
          }
        });
      });

      const response = await app.inject({
        method: 'POST',
        url: '/api/tasks',
        payload: {
          columnId: fixture.columnId,
          title: 'New card',
          description: 'created by the e2e test',
          priorityId: 2,
          eventId,
          dueDate: '2026-12-30',
          tagsIds: [1],
          attributedUsersIds: ['1'],
        },
      });

      expect(response.statusCode).toBe(201);
      expect(response.json()).toMatchObject({
        title: 'New card',
        priorityId: 2,
        dueDate: '2026-12-30',
        position: '500000500000000',
      });

      const message = JSON.parse(await received) as Record<string, unknown>;

      expect(message).toMatchObject({
        op: 'insert',
        entity: 'tasks',
        project: fixture.projectId,
        event: eventId,
        to: { title: 'New card', columnId: fixture.columnId },
      });
    } finally {
      listener?.stop();
      if (fixture) {
        await deleteTasksFixture(app, fixture.projectId);
      }
      await app.close();
    }
  });

  it('rejects invalid task creations', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    let fixture: TasksFixture | undefined;
    try {
      fixture = await createTasksFixture(app);
      const validPayload = {
        columnId: fixture.columnId,
        title: 'ok',
        description: 'ok',
        priorityId: 1,
        eventId: 'event-1',
      };
      const responses = await Promise.all([
        app.inject({
          method: 'POST',
          url: '/api/tasks',
          payload: { ...validPayload, title: '' },
        }),
        app.inject({
          method: 'POST',
          url: '/api/tasks',
          payload: { ...validPayload, dueDate: '12-08-2026' },
        }),
        app.inject({
          method: 'POST',
          url: '/api/tasks',
          payload: { ...validPayload, priorityId: 0 },
        }),
        app.inject({
          method: 'POST',
          url: '/api/tasks',
          payload: { ...validPayload, columnId: 99999999 },
        }),
      ]);

      expect(responses.map((response) => response.statusCode)).toStrictEqual([400, 400, 400, 404]);
    } finally {
      if (fixture) {
        await deleteTasksFixture(app, fixture.projectId);
      }
      await app.close();
    }
  });

  it('updates the content of a task and broadcasts the change', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    let fixture: TasksFixture | undefined;
    let listener: ReturnType<typeof createBoardListener> | undefined;
    try {
      fixture = await createTasksFixture(app);
      listener = createBoardListener(app.database, app.log);
      await listener.ready;
      await app.ready();
      const socket = await app.injectWS(`/api/ws?project=${String(fixture.projectId)}`);
      const eventId = randomUUID();
      const received = new Promise<string>((resolve) => {
        socket.on('message', (data) => {
          const text = readMessageText(data);
          if (text.includes(eventId)) {
            resolve(text);
          }
        });
      });

      const response = await app.inject({
        method: 'PATCH',
        url: `/api/tasks/${String(fixture.taskId)}/content`,
        payload: {
          title: 'edited title',
          description: 'edited description',
          priorityId: 3,
          eventId,
        },
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({
        id: fixture.taskId,
        title: 'edited title',
        priorityId: 3,
      });

      const message = JSON.parse(await received) as Record<string, unknown>;

      expect(message).toMatchObject({
        op: 'update',
        entity: 'tasks',
        id: fixture.taskId,
        event: eventId,
        to: { title: 'edited title', priorityId: 3 },
      });
    } finally {
      listener?.stop();
      if (fixture) {
        await deleteTasksFixture(app, fixture.projectId);
      }
      await app.close();
    }
  });

  it('deletes a task and broadcasts the removal', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    let fixture: TasksFixture | undefined;
    let listener: ReturnType<typeof createBoardListener> | undefined;
    try {
      fixture = await createTasksFixture(app);
      listener = createBoardListener(app.database, app.log);
      await listener.ready;
      await app.ready();
      const socket = await app.injectWS(`/api/ws?project=${String(fixture.projectId)}`);
      const eventId = randomUUID();
      const received = new Promise<string>((resolve) => {
        socket.on('message', (data) => {
          const text = readMessageText(data);
          if (text.includes(eventId)) {
            resolve(text);
          }
        });
      });

      const response = await app.inject({
        method: 'DELETE',
        url: `/api/tasks/${String(fixture.taskId)}?event=${eventId}`,
      });
      const missing = await app.inject({
        method: 'DELETE',
        url: `/api/tasks/${String(fixture.taskId)}?event=${eventId}`,
      });
      const invalid = await app.inject({ method: 'DELETE', url: '/api/tasks/abc?event=x' });

      expect(response.statusCode).toBe(204);
      expect(missing.statusCode).toBe(404);
      expect(invalid.statusCode).toBe(400);

      const message = JSON.parse(await received) as Record<string, unknown>;

      expect(message).toMatchObject({
        op: 'delete',
        entity: 'tasks',
        id: fixture.taskId,
        project: fixture.projectId,
        event: eventId,
      });

      // the fixture column is now empty (scoped: the local demo seed lives
      // in another project)
      const tasks = await app.inject({
        method: 'GET',
        url: `/api/tasks?column_id=${String(fixture.columnId)}`,
      });

      expect(tasks.json()).toStrictEqual([]);
    } finally {
      listener?.stop();
      if (fixture) {
        await deleteTasksFixture(app, fixture.projectId);
      }
      await app.close();
    }
  });

  it('validates task move requests before touching the database', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    const validPayload = { columnId: 1, afterId: null, eventId: 'event-1' };
    const responses = await Promise.all([
      app.inject({ method: 'PATCH', url: '/api/tasks/abc', payload: validPayload }),
      app.inject({ method: 'PATCH', url: '/api/tasks/1', payload: {} }),
      app.inject({
        method: 'PATCH',
        url: '/api/tasks/1',
        payload: { ...validPayload, eventId: 7 },
      }),
      app.inject({
        method: 'PATCH',
        url: '/api/tasks/1',
        payload: { ...validPayload, afterId: 'x' },
      }),
      app.inject({
        method: 'PATCH',
        url: '/api/tasks/99999999',
        payload: validPayload,
      }),
    ]);

    expect(responses.map((response) => response.statusCode)).toStrictEqual([
      400, 400, 400, 400, 404,
    ]);

    await app.close();
  });

  it('rejects a task move onto a neighbor that is not in the target column', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    let fixture: TasksFixture | undefined;
    try {
      fixture = await createTasksFixture(app);
      const otherColumnId = await insertColumn(app, fixture.projectId, 'Done', 2);
      const responses = await Promise.all([
        app.inject({
          method: 'PATCH',
          url: `/api/tasks/${String(fixture.taskId)}`,
          payload: { columnId: otherColumnId, afterId: fixture.taskId, eventId: 'event-1' },
        }),
        app.inject({
          method: 'PATCH',
          url: `/api/tasks/${String(fixture.taskId)}`,
          payload: { columnId: fixture.columnId, afterId: fixture.taskId, eventId: 'event-1' },
        }),
        app.inject({
          method: 'PATCH',
          url: `/api/tasks/${String(fixture.taskId)}`,
          payload: { columnId: 99999999, afterId: null, eventId: 'event-1' },
        }),
      ]);

      expect(responses.map((response) => response.statusCode)).toStrictEqual([400, 400, 404]);
    } finally {
      if (fixture) {
        await deleteTasksFixture(app, fixture.projectId);
      }
      await app.close();
    }
  });

  it('moves a task over HTTP and broadcasts the change on the board socket', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    let fixture: TasksFixture | undefined;
    let listener: ReturnType<typeof createBoardListener> | undefined;
    try {
      fixture = await createTasksFixture(app);
      const secondTaskId = getSingleRow(
        await app.database.query<{ id: number }>(
          'insert into "tasks" ("column_id", "priority_id", "title", "description", "position") values ($1, 1, $2, $3, $4) returning "id"',
          [fixture.columnId, 'e2e-task-2', 'second', '000002000000000']
        )
      ).id;

      listener = createBoardListener(app.database, app.log);
      await listener.ready;
      await app.ready();
      const socket = await app.injectWS(`/api/ws?project=${String(fixture.projectId)}`);
      const eventId = randomUUID();
      const received = new Promise<string>((resolve) => {
        socket.on('message', (data) => {
          const text = readMessageText(data);
          if (text.includes(eventId)) {
            resolve(text);
          }
        });
      });

      const response = await app.inject({
        method: 'PATCH',
        url: `/api/tasks/${String(secondTaskId)}`,
        payload: { columnId: fixture.columnId, afterId: null, eventId },
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({ id: secondTaskId, position: '000000499999999' });

      const message = JSON.parse(await received) as Record<string, unknown>;

      expect(message).toMatchObject({
        op: 'update',
        entity: 'tasks',
        id: secondTaskId,
        project: fixture.projectId,
        event: eventId,
        to: { columnId: fixture.columnId, position: '000000499999999' },
      });
    } finally {
      listener?.stop();
      if (fixture) {
        await deleteTasksFixture(app, fixture.projectId);
      }
      await app.close();
    }
  });

  it('moves a column over HTTP and broadcasts the renumbering', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    let fixture: TasksFixture | undefined;
    let listener: ReturnType<typeof createBoardListener> | undefined;
    try {
      fixture = await createTasksFixture(app);
      const secondColumnId = await insertColumn(app, fixture.projectId, 'Done', 2);

      listener = createBoardListener(app.database, app.log);
      await listener.ready;
      await app.ready();
      const socket = await app.injectWS(`/api/ws?project=${String(fixture.projectId)}`);
      const eventId = randomUUID();
      const received = new Promise<string>((resolve) => {
        socket.on('message', (data) => {
          const text = readMessageText(data);
          if (text.includes(eventId)) {
            resolve(text);
          }
        });
      });

      const response = await app.inject({
        method: 'PATCH',
        url: `/api/project-columns/${String(fixture.columnId)}`,
        payload: { projectId: fixture.projectId, afterId: secondColumnId, eventId },
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({
        id: fixture.columnId,
        position: 2,
        tasks: [expect.objectContaining({ id: fixture.taskId })],
      });

      const message = JSON.parse(await received) as Record<string, unknown>;

      expect(message).toMatchObject({
        entity: 'project_columns',
        id: secondColumnId,
        event: eventId,
        to: { position: 1 },
      });
    } finally {
      listener?.stop();
      if (fixture) {
        await deleteTasksFixture(app, fixture.projectId);
      }
      await app.close();
    }
  });

  it('validates column move requests', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    let fixture: TasksFixture | undefined;
    try {
      fixture = await createTasksFixture(app);
      const validPayload = { projectId: fixture.projectId, afterId: null, eventId: 'event-1' };
      const responses = await Promise.all([
        app.inject({ method: 'PATCH', url: '/api/project-columns/abc', payload: validPayload }),
        app.inject({ method: 'PATCH', url: '/api/project-columns/1', payload: { afterId: null } }),
        app.inject({
          method: 'PATCH',
          url: '/api/project-columns/1',
          payload: { ...validPayload, afterId: 'x' },
        }),
        app.inject({
          method: 'PATCH',
          url: '/api/project-columns/1',
          payload: { ...validPayload, eventId: 7 },
        }),
        app.inject({
          method: 'PATCH',
          url: '/api/project-columns/99999999',
          payload: validPayload,
        }),
        app.inject({
          method: 'PATCH',
          url: `/api/project-columns/${String(fixture.columnId)}`,
          payload: { ...validPayload, afterId: 99999999 },
        }),
        app.inject({
          method: 'PATCH',
          url: `/api/project-columns/${String(fixture.columnId)}`,
          payload: { ...validPayload, afterId: fixture.columnId },
        }),
      ]);

      expect(responses.map((response) => response.statusCode)).toStrictEqual([
        400, 400, 400, 400, 404, 400, 400,
      ]);
    } finally {
      if (fixture) {
        await deleteTasksFixture(app, fixture.projectId);
      }
      await app.close();
    }
  });

  it('creates a column and broadcasts the insert', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    let fixture: TasksFixture | undefined;
    let listener: ReturnType<typeof createBoardListener> | undefined;
    try {
      fixture = await createTasksFixture(app);
      listener = createBoardListener(app.database, app.log);
      await listener.ready;
      await app.ready();
      const socket = await app.injectWS(`/api/ws?project=${String(fixture.projectId)}`);
      const eventId = randomUUID();
      const received = new Promise<string>((resolve) => {
        socket.on('message', (data) => {
          const text = readMessageText(data);
          if (text.includes(eventId)) {
            resolve(text);
          }
        });
      });

      const response = await app.inject({
        method: 'POST',
        url: '/api/project-columns',
        payload: { projectId: fixture.projectId, title: 'New column', eventId },
      });

      expect(response.statusCode).toBe(201);
      expect(response.json()).toMatchObject({
        title: 'New column',
        position: 2,
        tasks: [],
      });

      const message = JSON.parse(await received) as Record<string, unknown>;

      expect(message).toMatchObject({
        op: 'insert',
        entity: 'project_columns',
        project: fixture.projectId,
        event: eventId,
        to: { title: 'New column', position: 2 },
      });

      const invalid = await Promise.all([
        app.inject({
          method: 'POST',
          url: '/api/project-columns',
          payload: { projectId: fixture.projectId, title: '', eventId: 'e' },
        }),
        app.inject({
          method: 'POST',
          url: '/api/project-columns',
          payload: { projectId: 99999999, title: 'x', eventId: 'e' },
        }),
      ]);

      expect(invalid.map((response) => response.statusCode)).toStrictEqual([400, 404]);
    } finally {
      listener?.stop();
      if (fixture) {
        await deleteTasksFixture(app, fixture.projectId);
      }
      await app.close();
    }
  });

  it('renames a column and broadcasts the update', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    let fixture: TasksFixture | undefined;
    let listener: ReturnType<typeof createBoardListener> | undefined;
    try {
      fixture = await createTasksFixture(app);
      listener = createBoardListener(app.database, app.log);
      await listener.ready;
      await app.ready();
      const socket = await app.injectWS(`/api/ws?project=${String(fixture.projectId)}`);
      const eventId = randomUUID();
      const received = new Promise<string>((resolve) => {
        socket.on('message', (data) => {
          const text = readMessageText(data);
          if (text.includes(eventId)) {
            resolve(text);
          }
        });
      });

      const response = await app.inject({
        method: 'PATCH',
        url: `/api/project-columns/${String(fixture.columnId)}/content`,
        payload: { title: 'Renamed', eventId },
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({
        id: fixture.columnId,
        title: 'Renamed',
        tasks: [expect.objectContaining({ id: fixture.taskId })],
      });

      const message = JSON.parse(await received) as Record<string, unknown>;

      expect(message).toMatchObject({
        op: 'update',
        entity: 'project_columns',
        id: fixture.columnId,
        event: eventId,
        to: { title: 'Renamed' },
      });

      const invalid = await Promise.all([
        app.inject({
          method: 'PATCH',
          url: '/api/project-columns/abc/content',
          payload: { title: 'x', eventId: 'e' },
        }),
        app.inject({
          method: 'PATCH',
          url: '/api/project-columns/99999999/content',
          payload: { title: 'x', eventId: 'e' },
        }),
        app.inject({
          method: 'PATCH',
          url: `/api/project-columns/${String(fixture.columnId)}/content`,
          payload: { title: '', eventId: 'e' },
        }),
      ]);

      expect(invalid.map((response) => response.statusCode)).toStrictEqual([400, 404, 400]);
    } finally {
      listener?.stop();
      if (fixture) {
        await deleteTasksFixture(app, fixture.projectId);
      }
      await app.close();
    }
  });

  it('deletes a column and broadcasts the removal', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    let fixture: TasksFixture | undefined;
    let listener: ReturnType<typeof createBoardListener> | undefined;
    try {
      fixture = await createTasksFixture(app);
      listener = createBoardListener(app.database, app.log);
      await listener.ready;
      await app.ready();
      const socket = await app.injectWS(`/api/ws?project=${String(fixture.projectId)}`);
      const eventId = randomUUID();
      const received = new Promise<string>((resolve) => {
        socket.on('message', (data) => {
          const text = readMessageText(data);
          if (text.includes(eventId)) {
            resolve(text);
          }
        });
      });

      const response = await app.inject({
        method: 'DELETE',
        url: `/api/project-columns/${String(fixture.columnId)}?event=${eventId}`,
      });
      const missing = await app.inject({
        method: 'DELETE',
        url: `/api/project-columns/${String(fixture.columnId)}?event=${eventId}`,
      });
      const invalid = await app.inject({
        method: 'DELETE',
        url: '/api/project-columns/abc?event=x',
      });
      const noEvent = await app.inject({
        method: 'DELETE',
        url: `/api/project-columns/${String(fixture.columnId)}`,
      });

      expect([
        response.statusCode,
        missing.statusCode,
        invalid.statusCode,
        noEvent.statusCode,
      ]).toStrictEqual([204, 404, 400, 400]);

      const message = JSON.parse(await received) as Record<string, unknown>;

      expect(message).toMatchObject({
        op: 'delete',
        entity: 'project_columns',
        id: fixture.columnId,
        project: fixture.projectId,
        event: eventId,
      });

      // the fixture task followed its column (on delete cascade)
      const tasks = await app.inject({
        method: 'GET',
        url: `/api/tasks?column_id=${String(fixture.columnId)}`,
      });

      expect(tasks.json()).toStrictEqual([]);
    } finally {
      listener?.stop();
      if (fixture) {
        await deleteTasksFixture(app, fixture.projectId);
      }
      await app.close();
    }
  });
});

describe.skipIf(!isTagsSchemaReady)('tag endpoints', () => {
  it('creates a tag and broadcasts the insert', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    let fixture: TasksFixture | undefined;
    let listener: ReturnType<typeof createBoardListener> | undefined;
    let createdTagId: number | undefined;
    try {
      fixture = await createTasksFixture(app);
      listener = createBoardListener(app.database, app.log);
      await listener.ready;
      await app.ready();
      const socket = await app.injectWS(`/api/ws?project=${String(fixture.projectId)}`);
      const eventId = randomUUID();
      const received = new Promise<string>((resolve) => {
        socket.on('message', (data) => {
          const text = readMessageText(data);
          if (text.includes(eventId)) {
            resolve(text);
          }
        });
      });

      const response = await app.inject({
        method: 'POST',
        url: '/api/tags',
        payload: { label: 'e2e-tag', color: '#2563eb', eventId },
      });

      expect(response.statusCode).toBe(201);
      expect(response.json()).toMatchObject({ label: 'e2e-tag', color: '#2563eb' });

      createdTagId = response.json<{ id: number }>().id;

      const message = JSON.parse(await received) as Record<string, unknown>;

      // tags belong to no project: the payload carries a null one
      expect(message).toMatchObject({
        op: 'insert',
        entity: 'tags',
        project: null,
        event: eventId,
      });

      const invalid = await Promise.all([
        app.inject({
          method: 'POST',
          url: '/api/tags',
          payload: { label: '', color: '#2563eb', eventId: 'e' },
        }),
        app.inject({
          method: 'POST',
          url: '/api/tags',
          payload: { label: 'e2e-other', color: 'blue', eventId: 'e' },
        }),
        app.inject({
          method: 'POST',
          url: '/api/tags',
          payload: { label: 'e2e-tag', color: '#dc2626', eventId: 'e2' },
        }),
      ]);

      expect(invalid.map((response) => response.statusCode)).toStrictEqual([400, 400, 409]);
    } finally {
      listener?.stop();
      if (createdTagId !== undefined) {
        await app.database.query('delete from "tags" where "id" = $1', [createdTagId]);
      }
      if (fixture) {
        await deleteTasksFixture(app, fixture.projectId);
      }
      await app.close();
    }
  });

  it('renames a tag and broadcasts the update', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    let fixture: TasksFixture | undefined;
    let listener: ReturnType<typeof createBoardListener> | undefined;
    const createdTagIds: number[] = [];
    try {
      fixture = await createTasksFixture(app);
      listener = createBoardListener(app.database, app.log);
      await listener.ready;
      await app.ready();
      const socket = await app.injectWS(`/api/ws?project=${String(fixture.projectId)}`);
      const eventId = randomUUID();
      const received = new Promise<string>((resolve) => {
        socket.on('message', (data) => {
          const text = readMessageText(data);
          if (text.includes(eventId)) {
            resolve(text);
          }
        });
      });

      const created = await app.inject({
        method: 'POST',
        url: '/api/tags',
        payload: { label: 'e2e-rename', color: '#16a34a', eventId: randomUUID() },
      });
      const clash = await app.inject({
        method: 'POST',
        url: '/api/tags',
        payload: { label: 'e2e-clash', color: '#0891b2', eventId: randomUUID() },
      });
      const tagId = created.json<{ id: number }>().id;
      createdTagIds.push(tagId, clash.json<{ id: number }>().id);

      const response = await app.inject({
        method: 'PATCH',
        url: `/api/tags/${String(tagId)}/content`,
        payload: { label: 'e2e-renamed', color: '#9333ea', eventId },
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toMatchObject({ id: tagId, label: 'e2e-renamed' });

      const message = JSON.parse(await received) as Record<string, unknown>;

      expect(message).toMatchObject({
        op: 'update',
        entity: 'tags',
        id: tagId,
        project: null,
        event: eventId,
      });

      const invalid = await Promise.all([
        app.inject({
          method: 'PATCH',
          url: '/api/tags/abc/content',
          payload: { label: 'x', color: '#000000', eventId: 'e' },
        }),
        app.inject({
          method: 'PATCH',
          url: '/api/tags/99999999/content',
          payload: { label: 'x', color: '#000000', eventId: 'e' },
        }),
        app.inject({
          method: 'PATCH',
          url: `/api/tags/${String(tagId)}/content`,
          payload: { label: '', color: '#000000', eventId: 'e' },
        }),
        app.inject({
          method: 'PATCH',
          url: `/api/tags/${String(tagId)}/content`,
          payload: { label: 'e2e-clash', color: '#000000', eventId: 'e' },
        }),
      ]);

      expect(invalid.map((response) => response.statusCode)).toStrictEqual([400, 404, 400, 409]);
    } finally {
      listener?.stop();
      if (createdTagIds.length > 0) {
        await app.database.query('delete from "tags" where "id" = any($1::int[])', [createdTagIds]);
      }
      if (fixture) {
        await deleteTasksFixture(app, fixture.projectId);
      }
      await app.close();
    }
  });

  it('deletes a tag, strips it from tasks and broadcasts the removal', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    let fixture: TasksFixture | undefined;
    let listener: ReturnType<typeof createBoardListener> | undefined;
    let createdTagId: number | undefined;
    try {
      fixture = await createTasksFixture(app);
      listener = createBoardListener(app.database, app.log);
      await listener.ready;
      await app.ready();
      const socket = await app.injectWS(`/api/ws?project=${String(fixture.projectId)}`);
      const eventId = randomUUID();
      const received = new Promise<string>((resolve) => {
        socket.on('message', (data) => {
          const text = readMessageText(data);
          if (text.includes(eventId)) {
            resolve(text);
          }
        });
      });

      const created = await app.inject({
        method: 'POST',
        url: '/api/tags',
        payload: { label: 'e2e-doomed', color: '#dc2626', eventId: randomUUID() },
      });

      expect(created.statusCode).toBe(201);

      createdTagId = created.json<{ id: number }>().id;
      // the fixture task wears the tag so the delete has something to strip
      await app.database.query('update "tasks" set "tags_ids" = array[$1::int] where "id" = $2', [
        createdTagId,
        fixture.taskId,
      ]);

      const response = await app.inject({
        method: 'DELETE',
        url: `/api/tags/${String(createdTagId)}?event=${eventId}`,
      });
      const missing = await app.inject({
        method: 'DELETE',
        url: `/api/tags/${String(createdTagId)}?event=${eventId}`,
      });
      const invalid = await app.inject({ method: 'DELETE', url: '/api/tags/abc?event=x' });
      const noEvent = await app.inject({
        method: 'DELETE',
        url: `/api/tags/${String(createdTagId)}`,
      });

      expect([
        response.statusCode,
        missing.statusCode,
        invalid.statusCode,
        noEvent.statusCode,
      ]).toStrictEqual([204, 404, 400, 400]);

      const rows = await app.database.query<{ tags_ids: number[] }>(
        'select "tags_ids" from "tasks" where "id" = $1',
        [fixture.taskId]
      );

      expect(rows.rows[0]?.tags_ids).toStrictEqual([]);

      const message = JSON.parse(await received) as Record<string, unknown>;

      expect(message).toMatchObject({
        op: 'delete',
        entity: 'tags',
        id: createdTagId,
        project: null,
        event: eventId,
      });
    } finally {
      listener?.stop();
      if (createdTagId !== undefined) {
        await app.database.query('delete from "tags" where "id" = $1', [createdTagId]);
      }
      if (fixture) {
        await deleteTasksFixture(app, fixture.projectId);
      }
      await app.close();
    }
  });

  it('creates a project and lists it empty', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    let projectId: number | undefined;
    try {
      const created = await app.inject({
        method: 'POST',
        url: '/api/projects',
        payload: { title: 'e2e-created' },
      });
      projectId = created.json<{ id: number }>().id;

      expect(created.statusCode).toBe(201);

      const projects = await app.inject({ method: 'GET', url: '/api/projects' });

      expect(projects.json()).toContainEqual({
        id: projectId,
        title: 'e2e-created',
        columns: [],
        members: [],
      });

      const rejected = await app.inject({
        method: 'POST',
        url: '/api/projects',
        payload: { title: '' },
      });

      expect(rejected.statusCode).toBe(400);
    } finally {
      if (projectId !== undefined) {
        await app.database.query('delete from "projects" where "id" = $1', [projectId]);
      }
      await app.close();
    }
  });

  // A membership FKs the better-auth user table, so the fixture inserts a
  // real user row and removes it after (the project delete cascades the
  // membership away first).
  it('adds a user to a project exactly once', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    let userId: string | undefined;
    let projectId: number | undefined;
    try {
      userId = getSingleRow(
        await app.database.query<{ id: string }>(
          'insert into "user" ("id", "name", "email", "emailVerified") values ($1, $2, $3, false) returning "id"',
          ['e2e-member', 'E2E Member', 'e2e-member@example.com']
        )
      ).id;
      projectId = getSingleRow(
        await app.database.query<{ id: number }>(
          'insert into "projects" ("title") values ($1) returning "id"',
          ['e2e-members']
        )
      ).id;
      const url = `/api/projects/${String(projectId)}/members`;
      const payload = { userId };

      const added = await app.inject({ method: 'POST', url, payload });

      expect([added.statusCode, await added.json()]).toStrictEqual([
        200,
        [{ id: userId, name: 'E2E Member', avatar: '' }],
      ]);

      const again = await app.inject({ method: 'POST', url, payload });

      expect(again.json()).toStrictEqual([{ id: userId, name: 'E2E Member', avatar: '' }]);

      const missingUser = await app.inject({
        method: 'POST',
        url,
        payload: { userId: 'nobody-id' },
      });
      const missingProject = await app.inject({
        method: 'POST',
        url: '/api/projects/99999999/members',
        payload,
      });

      expect([missingUser.statusCode, missingProject.statusCode]).toStrictEqual([404, 404]);

      const removed = await app.inject({ method: 'DELETE', url: `${url}/${userId}` });

      expect([removed.statusCode, await removed.json()]).toStrictEqual([200, []]);

      const removedAgain = await app.inject({ method: 'DELETE', url: `${url}/${userId}` });

      expect(removedAgain.json()).toStrictEqual([]);
    } finally {
      if (projectId !== undefined) {
        await app.database.query('delete from "projects" where "id" = $1', [projectId]);
      }
      if (userId !== undefined) {
        await app.database.query('delete from "user" where "id" = $1', [userId]);
      }
      await app.close();
    }
  });

  it('lists the users of the application', async () => {
    expect.hasAssertions();

    const app = createTestApp();
    let userId: string | undefined;
    try {
      userId = getSingleRow(
        await app.database.query<{ id: string }>(
          'insert into "user" ("id", "name", "email", "emailVerified") values ($1, $2, $3, false) returning "id"',
          ['e2e-listed-user', 'Listed User', 'e2e-listed@example.com']
        )
      ).id;

      const users = await app.inject({ method: 'GET', url: '/api/users' });

      expect(users.statusCode).toBe(200);
      expect(users.json()).toContainEqual({ id: userId, name: 'Listed User', avatar: '' });

      const invalid = await app.inject({
        method: 'POST',
        url: '/api/projects/abc/members',
        payload: { userId },
      });

      expect(invalid.statusCode).toBe(400);
    } finally {
      if (userId !== undefined) {
        await app.database.query('delete from "user" where "id" = $1', [userId]);
      }
      await app.close();
    }
  });
});
