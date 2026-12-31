-- SPDX-FileCopyrightText: 2026 ts-bastion contributors
-- SPDX-FileContributor: EriTheRed aka Azelann Borde <azelann.borde@gmail.com>
--
-- SPDX-License-Identifier: MIT

-- A membership ties a better-auth user to a project: the "my projects" page
-- reads it, the board's member picker writes it. The composite key makes
-- re-adding a member a no-op instead of an error.
create table "project_members" (
  "project_id" integer not null references "projects" ("id") on delete cascade,
  "user_id" text not null references "user" ("id") on delete cascade,
  primary key ("project_id", "user_id")
);
