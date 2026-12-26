-- SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
-- SPDX-FileContributor: Azelann Borde
--
-- SPDX-License-Identifier: MIT


create table "priorities" (
  "id" integer generated always as identity primary key,
  "label" text not null,
  "color" text not null
);

insert into "priorities" ("label", "color") values
  ('Must', '#dc2626'),
  ('Should', '#d97706'),
  ('Could', '#2563eb');

create table "tags" (
  "id" integer generated always as identity primary key,
  "label" text not null,
  "color" text not null
);

create table "projects" (
  "id" integer generated always as identity primary key,
  "title" text not null
);

create table "project_columns" (
  "id" integer generated always as identity primary key,
  "project_id" integer not null references "projects" ("id") on delete cascade,
  "title" text not null,
  "position" integer not null
);

-- A task is placed in a column; its project comes through the column.
-- Deleting a project or a column deletes its tasks (sub-tasks follow their
-- task). tags_ids / attributed_users_ids mirror the contract arrays: a task
-- holds its tag ids and its assignee ids (better-auth user ids, text).
create table "tasks" (
  "id" integer generated always as identity primary key,
  "column_id" integer references "project_columns" ("id") on delete cascade,
  "priority_id" integer not null references "priorities" ("id"),
  "title" text not null,
  "description" text not null,
  "due_date" date,
  "tags_ids" integer[] not null default '{}',
  "attributed_users_ids" text[] not null default '{}',
  "position" integer not null default 0
);

create table "sub_tasks" (
  "id" integer generated always as identity primary key,
  "task_id" integer not null references "tasks" ("id") on delete cascade,
  "text" text not null,
  "done" boolean not null default false
);

create index "project_columns_project_id_position_idx" on "project_columns" ("project_id", "position");

create index "tasks_column_id_position_idx" on "tasks" ("column_id", "position");

create index "sub_tasks_task_id_idx" on "sub_tasks" ("task_id");
