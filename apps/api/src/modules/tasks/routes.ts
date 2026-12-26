// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import type { Project, Task, TaskColumn } from '@vite-bastion/contracts';
import type { FastifyInstance } from 'fastify';
import type { Kysely, Selectable } from 'kysely';

import type { Database, ProjectColumnTable } from '../../shared/infrastructure/db/index.js';
import { createKysely } from '../../shared/infrastructure/db/index.js';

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
    return projects.map((project): Project => ({
      id: project.id,
      title: project.title,
      columns: columns
        .filter((column) => column.projectId === project.id)
        .map((column): TaskColumn => ({
          title: column.title,
          tasks: tasksByColumn.get(column.id) ?? [],
        })),
    }));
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
      title: column.title,
      tasks: tasksByColumn.get(column.id) ?? [],
    }));
  });
}
