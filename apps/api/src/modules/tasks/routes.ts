// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import {
  projectCreateSchema,
  projectMemberCreateSchema,
  tagCreateSchema,
  tagUpdateSchema,
  taskColumnCreateSchema,
  taskColumnRenameSchema,
  taskCreateSchema,
  taskUpdateSchema,
} from '@vite-bastion/contracts';
import type {
  Project,
  ProjectCreate,
  ProjectMemberCreate,
  TagCreate,
  TagUpdate,
  Task,
  TaskColumn,
  TaskColumnCreate,
  TaskColumnRename,
  TaskCreate,
  TaskUpdate,
  User,
} from '@vite-bastion/contracts';
import type { FastifyInstance } from 'fastify';
import type { Kysely, Selectable } from 'kysely';
import { sql } from 'kysely';

import type { Database, ProjectColumnTable } from '../../shared/infrastructure/db/index.js';
import { createKysely } from '../../shared/infrastructure/db/index.js';

import { keyBetween } from './key-between.js';
import { buildSubTask, buildSubTasksIds, buildTask } from './mappers.js';

type ProjectColumnRow = Selectable<ProjectColumnTable>;

// The sub-task ids of every task in one query, keyed by task id.
async function findSubTasksIds(
  database: Kysely<Database>,
  taskIds: number[]
): Promise<Map<number, number[]>> {
  if (taskIds.length === 0) {
    return new Map();
  }
  const rows = await database
    .selectFrom('subTasks')
    .select(['id', 'taskId'])
    .where('taskId', 'in', taskIds)
    .orderBy('id')
    .execute();
  return buildSubTasksIds(rows);
}

// The tasks of the given columns, keyed by column id, in board order.
async function findTasksForColumns(
  database: Kysely<Database>,
  columns: ProjectColumnRow[]
): Promise<Map<number, Task[]>> {
  const tasksByColumn = new Map<number, Task[]>();
  if (columns.length === 0) {
    return tasksByColumn;
  }
  const rows = await database
    .selectFrom('tasks')
    .selectAll()
    .where(
      'columnId',
      'in',
      columns.map((column) => column.id)
    )
    .orderBy('columnId')
    .orderBy('position')
    .execute();
  const subTasksIdsByTask = await findSubTasksIds(
    database,
    rows.map((row) => row.id)
  );
  for (const row of rows) {
    if (row.columnId === null) {
      continue;
    }
    const columnTasks = tasksByColumn.get(row.columnId) ?? [];
    columnTasks.push(buildTask(row, subTasksIdsByTask.get(row.id) ?? []));
    tasksByColumn.set(row.columnId, columnTasks);
  }
  return tasksByColumn;
}

// Section 6.1: read endpoints for the six entities. Every response matches
// the contracts, so the web app switches from the placeholder JSON files to
// these URLs without a component changing. Fastify's route generics would
// need a `Querystring` key, which the naming rules reject — the query is
// cast and parsed by hand instead, with a 400 on anything that is not an
// integer (validation arrives properly with 6.3's zod schemas).

// better-auth owns the `user` rows; this is the wire shape (image may be
// null in storage, the contract wants a string).
function buildUser(row: { id: string; name: string; image: string | null }): User {
  return { id: row.id, name: row.name, avatar: row.image ?? '' };
}

// Memberships and users in two queries, keyed by project — the codebase maps
// related rows by hand instead of joining.
async function findMembersByProject(database: Kysely<Database>): Promise<Map<number, User[]>> {
  const memberships = await database.selectFrom('projectMembers').selectAll().execute();
  const users = await database.selectFrom('user').select(['id', 'name', 'image']).execute();
  const usersById = new Map(users.map((user) => [user.id, user]));
  const membersByProject = new Map<number, User[]>();
  for (const membership of memberships) {
    const user = usersById.get(membership.userId);
    if (!user) {
      continue;
    }
    const members = membersByProject.get(membership.projectId) ?? [];
    members.push(buildUser(user));
    membersByProject.set(membership.projectId, members);
  }
  return membersByProject;
}

export function addTaskRoutes(fastify: FastifyInstance): void {
  const database = createKysely(fastify.database);

  fastify.get('/api/priorities', async () =>
    database.selectFrom('priorities').selectAll().orderBy('id').execute()
  );

  fastify.get('/api/tags', async () =>
    database.selectFrom('tags').selectAll().orderBy('id').execute()
  );

  fastify.get('/api/sub-tasks', async () => {
    const rows = await database.selectFrom('subTasks').selectAll().orderBy('id').execute();
    return rows.map(buildSubTask);
  });

  fastify.get('/api/tasks', async (request, reply) => {
    const query = request.query as Record<string, string | undefined>;
    const columnIdQuery = query['column_id'];
    let tasksQuery = database
      .selectFrom('tasks')
      .selectAll()
      .orderBy('columnId')
      .orderBy('position');
    if (columnIdQuery !== undefined) {
      const columnId = Number(columnIdQuery);
      if (!Number.isInteger(columnId)) {
        return reply.code(400).send({ error: 'column_id must be an integer' });
      }
      tasksQuery = tasksQuery.where('columnId', '=', columnId);
    }
    const rows = await tasksQuery.execute();
    const subTasksIdsByTask = await findSubTasksIds(
      database,
      rows.map((row) => row.id)
    );
    return rows.map((row) => buildTask(row, subTasksIdsByTask.get(row.id) ?? []));
  });

  fastify.get('/api/projects', async () => {
    const projects = await database
      .selectFrom('projects')
      .select(['id', 'title'])
      .orderBy('id')
      .execute();
    const columns = await database
      .selectFrom('projectColumns')
      .select(['id', 'projectId', 'title', 'position'])
      .orderBy('projectId')
      .orderBy('position')
      .execute();
    const tasksByColumn = await findTasksForColumns(database, columns);
    const membersByProject = await findMembersByProject(database);
    return projects.map((project): Project => ({
      id: project.id,
      title: project.title,
      columns: columns
        .filter((column) => column.projectId === project.id)
        .map((column): TaskColumn => ({
          id: column.id,
          title: column.title,
          position: column.position,
          tasks: tasksByColumn.get(column.id) ?? [],
        })),
      members: membersByProject.get(project.id) ?? [],
    }));
  });

  fastify.get('/api/users', async () => {
    const rows = await database
      .selectFrom('user')
      .select(['id', 'name', 'image'])
      .orderBy('name')
      .execute();
    return rows.map(buildUser);
  });

  fastify.post(
    '/api/projects',
    {
      schema: {
        body: projectCreateSchema,
      },
    },
    async (request, reply) => {
      const body = request.body as ProjectCreate;
      const inserted = await database
        .insertInto('projects')
        .values({ title: body.title })
        .returningAll()
        .executeTakeFirstOrThrow();
      return reply.code(201).send({
        id: inserted.id,
        title: inserted.title,
        columns: [],
        members: [],
      });
    }
  );

  // Adding a member is idempotent (the composite primary key swallows the
  // duplicate) and returns the project's members as they now stand.
  fastify.post(
    '/api/projects/:id/members',
    {
      schema: {
        body: projectMemberCreateSchema,
      },
    },
    async (request, reply) => {
      const parameters = request.params as { id?: string };
      const projectId = Number(parameters.id);
      if (!Number.isInteger(projectId)) {
        return reply.code(400).send({ error: 'project id must be an integer' });
      }
      const body = request.body as ProjectMemberCreate;
      const project = await database
        .selectFrom('projects')
        .select('id')
        .where('id', '=', projectId)
        .executeTakeFirst();
      if (!project) {
        return reply.code(404).send({ error: 'project not found' });
      }
      const user = await database
        .selectFrom('user')
        .select('id')
        .where('id', '=', body.userId)
        .executeTakeFirst();
      if (!user) {
        return reply.code(404).send({ error: 'user not found' });
      }
      await database
        .insertInto('projectMembers')
        .values({ projectId, userId: body.userId })
        .onConflict((conflict) => conflict.doNothing())
        .execute();
      const membersByProject = await findMembersByProject(database);
      return membersByProject.get(projectId) ?? [];
    }
  );

  // Removing a member is idempotent too (deleting a missing row is a no-op)
  // and answers with the members that remain.
  fastify.delete('/api/projects/:id/members/:userId', async (request, reply) => {
    const parameters = request.params as { id?: string; userId?: string };
    const projectId = Number(parameters.id);
    if (!Number.isInteger(projectId)) {
      return reply.code(400).send({ error: 'project id must be an integer' });
    }
    const userId = parameters.userId;
    if (!userId) {
      return reply.code(400).send({ error: 'user id is required' });
    }
    const project = await database
      .selectFrom('projects')
      .select('id')
      .where('id', '=', projectId)
      .executeTakeFirst();
    if (!project) {
      return reply.code(404).send({ error: 'project not found' });
    }
    await database
      .deleteFrom('projectMembers')
      .where('projectId', '=', projectId)
      .where('userId', '=', userId)
      .execute();
    const membersByProject = await findMembersByProject(database);
    return membersByProject.get(projectId) ?? [];
  });

  fastify.get('/api/project-columns', async (request, reply) => {
    const query = request.query as Record<string, string | undefined>;
    const projectIdQuery = query['project_id'];
    if (projectIdQuery === undefined) {
      return reply.code(400).send({ error: 'project_id is required' });
    }
    const projectId = Number(projectIdQuery);
    if (!Number.isInteger(projectId)) {
      return reply.code(400).send({ error: 'project_id must be an integer' });
    }
    const columns = await database
      .selectFrom('projectColumns')
      .select(['id', 'projectId', 'title', 'position'])
      .where('projectId', '=', projectId)
      .orderBy('position')
      .execute();
    const tasksByColumn = await findTasksForColumns(database, columns);
    return columns.map((column): TaskColumn => ({
      id: column.id,
      title: column.title,
      position: column.position,
      tasks: tasksByColumn.get(column.id) ?? [],
    }));
  });

  // 6.3 creation: the trigger broadcasts an `insert` carrying the new row in
  // `to`, so every connected client adds the card. The creator remembers the
  // eventId before the request and never applies its own insert.
  fastify.post(
    '/api/tasks',
    {
      schema: {
        body: taskCreateSchema,
      },
    },
    async (request, reply) => {
      const body = request.body as TaskCreate;
      const column = await database
        .selectFrom('projectColumns')
        .select('id')
        .where('id', '=', body.columnId)
        .executeTakeFirst();
      if (!column) {
        return reply.code(404).send({ error: 'column not found' });
      }
      const last = await database
        .selectFrom('tasks')
        .select('position')
        .where('columnId', '=', body.columnId)
        .orderBy('position', 'desc')
        .limit(1)
        .executeTakeFirst();
      const position = keyBetween(last?.position ?? null, null);

      const inserted = await database.transaction().execute(async (transaction) => {
        await sql`select set_config('bastion.event_id', ${body.eventId}, true)`.execute(
          transaction
        );
        return transaction
          .insertInto('tasks')
          .values({
            columnId: body.columnId,
            priorityId: body.priorityId,
            title: body.title,
            description: body.description,
            dueDate: body.dueDate ? new Date(`${body.dueDate}T00:00:00`) : null,
            tagsIds: body.tagsIds ?? [],
            attributedUsersIds: body.attributedUsersIds ?? [],
            position,
          })
          .returningAll()
          .executeTakeFirstOrThrow();
      });
      return reply.code(201).send(buildTask(inserted, []));
    }
  );

  // 6.3 content edit (title/description/priority/date/tags/users): unlike
  // the move endpoint this touches no position, the trigger's `update` still
  // carries the whole row in `to` so remote clients refresh the card.
  fastify.patch(
    '/api/tasks/:id/content',
    {
      schema: {
        body: taskUpdateSchema,
      },
    },
    async (request, reply) => {
      const body = request.body as TaskUpdate;
      const parameters = request.params as { id?: string };
      const taskId = Number(parameters.id);
      if (!Number.isInteger(taskId)) {
        return reply.code(400).send({ error: 'task id must be an integer' });
      }
      const task = await database
        .selectFrom('tasks')
        .select('id')
        .where('id', '=', taskId)
        .executeTakeFirst();
      if (!task) {
        return reply.code(404).send({ error: 'task not found' });
      }
      const updated = await database.transaction().execute(async (transaction) => {
        await sql`select set_config('bastion.event_id', ${body.eventId}, true)`.execute(
          transaction
        );
        return transaction
          .updateTable('tasks')
          .set({
            title: body.title,
            description: body.description,
            priorityId: body.priorityId,
            dueDate: body.dueDate ? new Date(`${body.dueDate}T00:00:00`) : null,
            tagsIds: body.tagsIds ?? [],
            attributedUsersIds: body.attributedUsersIds ?? [],
          })
          .where('id', '=', taskId)
          .returningAll()
          .executeTakeFirstOrThrow();
      });
      const subTasksIdsByTask = await findSubTasksIds(database, [taskId]);
      return buildTask(updated, subTasksIdsByTask.get(taskId) ?? []);
    }
  );

  // 6.3 deletion: sub-tasks follow their task (on delete cascade); the
  // trigger broadcasts a `delete` carrying the old row so clients drop the
  // card. The eventId rides the query string (a DELETE has no body) and is
  // set as the trigger GUC so the originator skips its own echo.
  fastify.delete('/api/tasks/:id', async (request, reply) => {
    const parameters = request.params as { id?: string };
    const taskId = Number(parameters.id);
    if (!Number.isInteger(taskId)) {
      return reply.code(400).send({ error: 'task id must be an integer' });
    }
    const query = request.query as Record<string, string | undefined>;
    const eventId = query['event'];
    if (!(typeof eventId === 'string' && eventId.length > 0 && eventId.length <= 64)) {
      return reply.code(400).send({ error: 'event query parameter is required' });
    }
    const task = await database
      .selectFrom('tasks')
      .select('id')
      .where('id', '=', taskId)
      .executeTakeFirst();
    if (!task) {
      return reply.code(404).send({ error: 'task not found' });
    }
    await database.transaction().execute(async (transaction) => {
      await sql`select set_config('bastion.event_id', ${eventId}, true)`.execute(transaction);
      await transaction.deleteFrom('tasks').where('id', '=', taskId).execute();
    });
    return reply.code(204).send();
  });

  // 6.3 column creation: position = last + 1 lands the column at the board's
  // right edge. The trigger broadcasts an `insert` carrying title/position in
  // `to`, so every connected client adds it.
  fastify.post(
    '/api/project-columns',
    {
      schema: {
        body: taskColumnCreateSchema,
      },
    },
    async (request, reply) => {
      const body = request.body as TaskColumnCreate;
      const project = await database
        .selectFrom('projects')
        .select('id')
        .where('id', '=', body.projectId)
        .executeTakeFirst();
      if (!project) {
        return reply.code(404).send({ error: 'project not found' });
      }
      const last = await database
        .selectFrom('projectColumns')
        .select('position')
        .where('projectId', '=', body.projectId)
        .orderBy('position', 'desc')
        .limit(1)
        .executeTakeFirst();
      const inserted = await database.transaction().execute(async (transaction) => {
        await sql`select set_config('bastion.event_id', ${body.eventId}, true)`.execute(
          transaction
        );
        return transaction
          .insertInto('projectColumns')
          .values({
            projectId: body.projectId,
            title: body.title,
            position: (last?.position ?? 0) + 1,
          })
          .returningAll()
          .executeTakeFirstOrThrow();
      });
      return reply.code(201).send({
        id: inserted.id,
        title: inserted.title,
        position: inserted.position,
        tasks: [],
      });
    }
  );

  // 6.3 column rename: the trigger's `update` carries the new title in `to`.
  fastify.patch(
    '/api/project-columns/:id/content',
    {
      schema: {
        body: taskColumnRenameSchema,
      },
    },
    async (request, reply) => {
      const body = request.body as TaskColumnRename;
      const parameters = request.params as { id?: string };
      const columnId = Number(parameters.id);
      if (!Number.isInteger(columnId)) {
        return reply.code(400).send({ error: 'column id must be an integer' });
      }
      const column = await database
        .selectFrom('projectColumns')
        .select('id')
        .where('id', '=', columnId)
        .executeTakeFirst();
      if (!column) {
        return reply.code(404).send({ error: 'column not found' });
      }
      const updated = await database.transaction().execute(async (transition) => {
        await sql`select set_config('bastion.event_id', ${body.eventId}, true)`.execute(transition);
        return transition
          .updateTable('projectColumns')
          .set({ title: body.title })
          .where('id', '=', columnId)
          .returningAll()
          .executeTakeFirstOrThrow();
      });
      const tasksByColumn = await findTasksForColumns(database, [updated]);
      return {
        id: updated.id,
        title: updated.title,
        position: updated.position,
        tasks: tasksByColumn.get(columnId) ?? [],
      };
    }
  );

  // 6.3 column deletion: tasks follow their column (on delete cascade); the
  // trigger broadcasts a `delete` carrying the old row so clients refetch.
  // The eventId rides the query string (a DELETE has no body).
  fastify.delete('/api/project-columns/:id', async (request, reply) => {
    const parameters = request.params as { id?: string };
    const columnId = Number(parameters.id);
    if (!Number.isInteger(columnId)) {
      return reply.code(400).send({ error: 'column id must be an integer' });
    }
    const query = request.query as Record<string, string | undefined>;
    const eventId = query['event'];
    if (!(typeof eventId === 'string' && eventId.length > 0 && eventId.length <= 64)) {
      return reply.code(400).send({ error: 'event query parameter is required' });
    }
    const column = await database
      .selectFrom('projectColumns')
      .select('id')
      .where('id', '=', columnId)
      .executeTakeFirst();
    if (!column) {
      return reply.code(404).send({ error: 'column not found' });
    }
    await database.transaction().execute(async (transition) => {
      await sql`select set_config('bastion.event_id', ${eventId}, true)`.execute(transition);
      await transition.deleteFrom('projectColumns').where('id', '=', columnId).execute();
    });
    return reply.code(204).send();
  });

  // 6.3 tag creation. Labels must stay unique (the web's editor keys its
  // chips on the label, and migration 0004 backs that with an index), so a
  // clash answers 409 instead of inserting a second row with the same name.
  fastify.post(
    '/api/tags',
    {
      schema: {
        body: tagCreateSchema,
      },
    },
    async (request, reply) => {
      const body = request.body as TagCreate;
      const existing = await database
        .selectFrom('tags')
        .select('id')
        .where('label', '=', body.label)
        .executeTakeFirst();
      if (existing) {
        return reply.code(409).send({ error: 'label already used' });
      }
      const inserted = await database.transaction().execute(async (transaction) => {
        await sql`select set_config('bastion.event_id', ${body.eventId}, true)`.execute(
          transaction
        );
        return transaction
          .insertInto('tags')
          .values({ label: body.label, color: body.color })
          .returningAll()
          .executeTakeFirstOrThrow();
      });
      return reply.code(201).send(inserted);
    }
  );

  // 6.3 tag rename/recolor: same eventId plumbing as the other writes.
  fastify.patch(
    '/api/tags/:id/content',
    {
      schema: {
        body: tagUpdateSchema,
      },
    },
    async (request, reply) => {
      const body = request.body as TagUpdate;
      const parameters = request.params as { id?: string };
      const tagId = Number(parameters.id);
      if (!Number.isInteger(tagId)) {
        return reply.code(400).send({ error: 'tag id must be an integer' });
      }
      const tag = await database
        .selectFrom('tags')
        .select('id')
        .where('id', '=', tagId)
        .executeTakeFirst();
      if (!tag) {
        return reply.code(404).send({ error: 'tag not found' });
      }
      const clash = await database
        .selectFrom('tags')
        .select('id')
        .where('label', '=', body.label)
        .where('id', '!=', tagId)
        .executeTakeFirst();
      if (clash) {
        return reply.code(409).send({ error: 'label already used' });
      }
      return database.transaction().execute(async (transition) => {
        await sql`select set_config('bastion.event_id', ${body.eventId}, true)`.execute(transition);
        return transition
          .updateTable('tags')
          .set({ label: body.label, color: body.color })
          .where('id', '=', tagId)
          .returningAll()
          .executeTakeFirstOrThrow();
      });
    }
  );

  // 6.3 tag deletion. The tag goes first so its broadcast wins the event-id
  // dedupe, then its id is stripped from the tasks that used it: that rewrite
  // fires the tasks trigger, so the cards hear about it under the same event.
  fastify.delete('/api/tags/:id', async (request, reply) => {
    const parameters = request.params as { id?: string };
    const tagId = Number(parameters.id);
    if (!Number.isInteger(tagId)) {
      return reply.code(400).send({ error: 'tag id must be an integer' });
    }
    const query = request.query as Record<string, string | undefined>;
    const eventId = query['event'];
    if (!(typeof eventId === 'string' && eventId.length > 0 && eventId.length <= 64)) {
      return reply.code(400).send({ error: 'event query parameter is required' });
    }
    const tag = await database
      .selectFrom('tags')
      .select('id')
      .where('id', '=', tagId)
      .executeTakeFirst();
    if (!tag) {
      return reply.code(404).send({ error: 'tag not found' });
    }
    await database.transaction().execute(async (transition) => {
      await sql`select set_config('bastion.event_id', ${eventId}, true)`.execute(transition);
      await transition.deleteFrom('tags').where('id', '=', tagId).execute();
      await sql`update "tasks" set "tags_ids" = array_remove("tags_ids", ${tagId}::int)
                where "tags_ids" @> array[${tagId}::int]`.execute(transition);
    });
    return reply.code(204).send();
  });

  // 6.2 move endpoints. The client says where the item landed (the neighbor
  // that now sits above it) and supplies its own eventId: the id is written
  // into the trigger's bastion.event_id GUC, so the originator recognizes and
  // skips its own echo. Validation stays hand-rolled until 6.3's zod schemas.
  fastify.patch('/api/tasks/:id', async (request, reply) => {
    const parameters = request.params as { id?: string };
    const taskId = Number(parameters.id);
    if (!Number.isInteger(taskId)) {
      return reply.code(400).send({ error: 'task id must be an integer' });
    }
    const body = request.body as Record<string, unknown> | undefined;
    const columnId = body?.['columnId'];
    const afterId = body?.['afterId'];
    const eventId = body?.['eventId'];
    if (!isPositiveInteger(columnId)) {
      return reply.code(400).send({ error: 'columnId must be a positive integer' });
    }
    if (!(afterId === null || isPositiveInteger(afterId))) {
      return reply.code(400).send({ error: 'afterId must be a positive integer or null' });
    }
    if (!(typeof eventId === 'string' && eventId.length > 0 && eventId.length <= 64)) {
      return reply
        .code(400)
        .send({ error: 'eventId must be a non-empty string of at most 64 characters' });
    }
    const task = await database
      .selectFrom('tasks')
      .select(['id', 'columnId'])
      .where('id', '=', taskId)
      .executeTakeFirst();
    if (!task) {
      return reply.code(404).send({ error: 'task not found' });
    }
    const column = await database
      .selectFrom('projectColumns')
      .select('id')
      .where('id', '=', columnId)
      .executeTakeFirst();
    if (!column) {
      return reply.code(404).send({ error: 'column not found' });
    }

    let leftKey: string | null = null;
    let rightKey: string | null;
    if (afterId === null) {
      const first = await database
        .selectFrom('tasks')
        .select('position')
        .where('columnId', '=', columnId)
        .orderBy('position')
        .limit(1)
        .executeTakeFirst();
      rightKey = first?.position ?? null;
    } else {
      if (afterId === taskId) {
        return reply.code(400).send({ error: 'afterId must not be the task being moved' });
      }
      const after = await database
        .selectFrom('tasks')
        .select(['columnId', 'position'])
        .where('id', '=', afterId)
        .executeTakeFirst();
      if (after?.columnId !== columnId) {
        return reply.code(400).send({ error: 'afterId must be a task of the target column' });
      }
      leftKey = after.position;
      const next = await database
        .selectFrom('tasks')
        .select('position')
        .where('columnId', '=', columnId)
        .where('position', '>', after.position)
        .orderBy('position')
        .limit(1)
        .executeTakeFirst();
      rightKey = next?.position ?? null;
    }
    const position = keyBetween(leftKey, rightKey);

    await database.transaction().execute(async (transaction) => {
      await sql`select set_config('bastion.event_id', ${eventId}, true)`.execute(transaction);
      await transaction
        .updateTable('tasks')
        .set({ columnId, position })
        .where('id', '=', taskId)
        .execute();
    });

    const updated = await database
      .selectFrom('tasks')
      .selectAll()
      .where('id', '=', taskId)
      .executeTakeFirstOrThrow();
    const subTasksIdsByTask = await findSubTasksIds(database, [taskId]);
    return buildTask(updated, subTasksIdsByTask.get(taskId) ?? []);
  });

  fastify.patch('/api/project-columns/:id', async (request, reply) => {
    const parameters = request.params as { id?: string };
    const columnId = Number(parameters.id);
    if (!Number.isInteger(columnId)) {
      return reply.code(400).send({ error: 'column id must be an integer' });
    }
    const body = request.body as Record<string, unknown> | undefined;
    const projectId = body?.['projectId'];
    const afterId = body?.['afterId'];
    const eventId = body?.['eventId'];
    if (!isPositiveInteger(projectId)) {
      return reply.code(400).send({ error: 'projectId must be a positive integer' });
    }
    if (!(afterId === null || isPositiveInteger(afterId))) {
      return reply.code(400).send({ error: 'afterId must be a positive integer or null' });
    }
    if (!(typeof eventId === 'string' && eventId.length > 0 && eventId.length <= 64)) {
      return reply
        .code(400)
        .send({ error: 'eventId must be a non-empty string of at most 64 characters' });
    }
    const column = await database
      .selectFrom('projectColumns')
      .select(['id', 'projectId', 'title', 'position'])
      .where('id', '=', columnId)
      .where('projectId', '=', projectId)
      .executeTakeFirst();
    if (!column) {
      return reply.code(404).send({ error: 'column not found' });
    }
    if (afterId === columnId) {
      return reply.code(400).send({ error: 'afterId must not be the column being moved' });
    }
    const ordered = await database
      .selectFrom('projectColumns')
      .select(['id', 'position'])
      .where('projectId', '=', projectId)
      .orderBy('position')
      .execute();
    const ids = ordered.map((row) => row.id);
    if (afterId !== null && !ids.includes(afterId)) {
      return reply.code(400).send({ error: 'afterId must be a column of the project' });
    }

    // integer positions leave no room for fractional keys, so a column move
    // renumbers the whole project — a handful of rows, one notification each
    const remainingIds = ids.filter((id) => id !== columnId);
    remainingIds.splice(afterId === null ? 0 : remainingIds.indexOf(afterId) + 1, 0, columnId);
    const currentPositions = new Map(ordered.map((row) => [row.id, row.position]));
    await database.transaction().execute(async (transaction) => {
      await sql`select set_config('bastion.event_id', ${eventId}, true)`.execute(transaction);
      for (const [index, id] of remainingIds.entries()) {
        const rank = index + 1;
        if (currentPositions.get(id) !== rank) {
          await transaction
            .updateTable('projectColumns')
            .set({ position: rank })
            .where('id', '=', id)
            .execute();
        }
      }
    });

    const updated = await database
      .selectFrom('projectColumns')
      .selectAll()
      .where('id', '=', columnId)
      .executeTakeFirstOrThrow();
    const tasksByColumn = await findTasksForColumns(database, [updated]);
    const taskColumn: TaskColumn = {
      id: updated.id,
      title: updated.title,
      position: updated.position,
      tasks: tasksByColumn.get(columnId) ?? [],
    };
    return taskColumn;
  });
}

const isPositiveInteger = (value: unknown): value is number =>
  Number.isInteger(value) && (value as number) > 0;
