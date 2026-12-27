-- SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
-- SPDX-FileContributor: Azelann Borde
--
-- SPDX-License-Identifier: MIT

alter table "tasks" alter column "position" drop default;
alter table "tasks" alter column "position" type text
  using lpad(("position"::bigint * 1000000000)::text, 15, '0');

create or replace function tasks_notify() returns trigger
language plpgsql as $$
declare
  row_record record;
  project_id integer;
  event_id   text;
begin
  if TG_OP = 'DELETE' then
    row_record := OLD;
  else
    row_record := NEW;
  end if;

  select pc."project_id" into project_id
  from "project_columns" as pc
  where pc."id" = row_record.column_id;

  event_id := coalesce(
    current_setting('bastion.event_id', true),
    gen_random_uuid()::text
  );

  perform pg_notify('board_changed', json_build_object(
    'op',      lower(TG_OP),
    'entity',  'tasks',
    'id',      row_record.id,
    'project', project_id,
    'event',    event_id,
    'to',      json_build_object(
      'columnId',           row_record.column_id,
      'position',           row_record.position,
      'title',              row_record.title,
      'priorityId',         row_record.priority_id,
      'description',        row_record.description,
      'dueDate',            row_record.due_date,
      'tagsIds',            row_record.tags_ids,
      'attributedUsersIds', row_record.attributed_users_ids
    )
  )::text);

  return NEW;
end;
$$;

create trigger tasks_realtime_trigger
  after insert or update or delete on "tasks"
  for each row execute function tasks_notify();


create or replace function project_columns_notify() returns trigger
language plpgsql as $$
declare
  row_record record;
  event_id   text;
begin
  if TG_OP = 'DELETE' then
    row_record := OLD;
  else
    row_record := NEW;
  end if;

  event_id := coalesce(
    current_setting('bastion.event_id', true),
    gen_random_uuid()::text
  );

  perform pg_notify('board_changed', json_build_object(
    'op',      lower(TG_OP),
    'entity',  'project_columns',
    'id',      row_record.id,
    'project', row_record.project_id,
    'event',    event_id,
    'to',      json_build_object(
      'title',    row_record.title,
      'position', row_record.position
    )
  )::text);

  return NEW;
end;
$$;

create trigger project_columns_realtime_trigger
  after insert or update or delete on "project_columns"
  for each row execute function project_columns_notify();
