-- SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
-- SPDX-FileContributor: Azelann Borde
--
-- SPDX-License-Identifier: MIT

-- 6.3 tag realtime: tags belong to no project, so the payload carries a null
-- project and the board listener fans it out to every connected board. The
-- unique index backs the API's duplicate-label check (the web's tag editor
-- keys its chips on the label, so labels must stay unique).
create unique index "tags_label_key" on "tags" ("label");

create or replace function tags_notify() returns trigger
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
    'entity',  'tags',
    'id',      row_record.id,
    'project', null,
    'event',   event_id
  )::text);

  return NEW;
end;
$$;

create trigger tags_realtime_trigger
  after insert or update or delete on "tags"
  for each row execute function tags_notify();
