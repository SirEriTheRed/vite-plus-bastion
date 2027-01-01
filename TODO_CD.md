<!--
SPDX-FileCopyrightText: 2026 ts-bastion contributors
SPDX-FileContributor: EriTheRed aka Azelann Borde <azelann.borde@gmail.com>

SPDX-License-Identifier: MIT
-->

# TODO — backend: Fastify + Postgres

The web app already builds and redeploys the target PC on every merge to
`main`. This file is what is left to give it a backend, in the order to do it.

**Stack**: Fastify (one API service), Postgres (our own database),
better-auth (logins), Kysely (type-safe queries), zod (validation, shared
with the web app). No other backend service.

**Rules**: the browser only talks to `/api`, same origin as the web app — so
no CORS anywhere. Fastify is the only thing that holds database credentials;
nothing secret ever reaches the client. The database is stateful: it deploys
on its own, an app merge must never restart it.

> Status: sections 1–5 are done (2026-12-25) and so is 6.1 (2026-12-26) —
> `pnpm run check` and `pnpm test` are green (22 API tests, 5 of them skip
> locally until migration 0002 is applied, and 24 web tests).

## 1. Fastify — get a server running

- [x] 1.1 Add `fastify` to `apps/api`
- [x] 1.2 `src/bootstrap/app.ts` exports `buildApp()`: it creates the app and
      registers routes but never listens. Tests call it directly with
      `app.inject()`, so they need no ports and no network
- [x] 1.3 `src/index.ts` becomes the entry point: it calls `buildApp()` and
      listens on port 3000. Delete `logHello`
- [x] 1.4 Add `GET /api/health` returning `{ "status": "ok" }` — the compose
      health check and the first test both use it
- [x] 1.5 Read `.env` with Node's built-in `process.loadEnvFile()` (no extra
      dependency). If a required variable is missing, crash at startup with a
      message naming the variable — never print its value
- [x] 1.6 Replace `tests/hello.test.ts` with a health test. `pnpm test` and
      `pnpm run check` must be green

## 2. Postgres — get a database running

You never install Postgres on the machine: Docker runs it, and the same
compose file works on your dev box and on the target. Docker is already
here (`docker --version` → 29.x, `docker compose version` → 5.x).

- [x] 2.1 Create `infra/db/compose.yml`:

```yaml
services:
  db:
    image: postgres:18-alpine
    container_name: vite-plus-bastion-db
    restart: unless-stopped
    environment:
      POSTGRES_USER: ${POSTGRES_USER:?set it in infra/db/.env}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?set it in infra/db/.env}
      POSTGRES_DB: ${POSTGRES_DB:?set it in infra/db/.env}
    ports:
      - '127.0.0.1:5432:5432'
    volumes:
      - postgres-data:/var/lib/postgresql/data
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U "$$POSTGRES_USER" -d "$$POSTGRES_DB"']
      interval: 5s
      timeout: 3s
      retries: 5
    networks:
      - data

volumes:
  postgres-data:

networks:
  data:
    name: data
```

Notes: the image tag is pinned (never `latest`); the port is bound to
`127.0.0.1` only — local tools and the migration runner reach it, nothing
else can; the compose file creates the shared `data` network itself, so
there is no manual `docker network create`; the named volume keeps the data
across restarts and upgrades.

- [x] 2.2 Create the credentials file:

```bash
cp infra/db/.env.example infra/db/.env
openssl rand -base64 32 # paste the output as POSTGRES_PASSWORD
```

`infra/db/.env.example` (committed, placeholders only):

```bash
POSTGRES_USER=app
POSTGRES_PASSWORD=change-me
POSTGRES_DB=app
```

The real `.env` is git-ignored and exists only on your machine and on the
target.

- [x] 2.3 Start it and look at it:

```bash
docker compose -f infra/db/compose.yml up -d
docker compose -f infra/db/compose.yml ps
docker compose -f infra/db/compose.yml exec db psql -U app -d app -c '\dt'
```

Expected: `ps` shows `Up` (healthy), and `psql` prints "No relations found"
— an empty database, which is correct at this point.

- [x] 2.4 Write the migration runner. Plain SQL files live in
      `apps/api/migrations/NNNN_name.sql` and apply in filename order:
  - `src/shared/infrastructure/migrate.ts` — the logic: create
    `schema_migrations (filename primary key, applied_at timestamptz)`, list
    the directory, sort it, skip the files already recorded, apply each new
    one inside a transaction and record it
  - `src/migrate.ts` — the entry point: `loadEnvFile()`, read
    `DATABASE_URL`, call the logic. No HTTP server here
  - `"db:migrate": "tsx src/migrate.ts"` in the `apps/api` scripts
  - one test for the "which files are still pending" decision (the part that
    can be wrong without a database)

- [x] 2.5 Point local dev at the database — create `apps/api/.env`:

```bash
DATABASE_URL=postgresql://app:<the same password>@127.0.0.1:5433/app
```

      The host port is **5433**, not the 5432 from step 2.1: the
      `odyssey_backend` project owns `0.0.0.0:5432` on this machine, so
      `infra/db/compose.yml` publishes `127.0.0.1:5433` instead. The password
      must be percent-encoded in the URL (`+` → `%2B`, `/` → `%2F`, `=` →
      `%3D`) — a raw base64 password makes `pg`'s URL parser throw. Inside the
      `data` network (production) nothing changes: containers still reach the
      db as `db:5432`.

Also add `.env` to `.secretlintignore`, so local secret scans skip your
real password (CI never sees the file — it is git-ignored).

- [x] 2.6 Run it twice on the empty database:

```bash
pnpm --filter @vite-bastion/api db:migrate # run 1: creates schema_migrations
pnpm --filter @vite-bastion/api db:migrate # run 2: "nothing to apply"
docker compose -f infra/db/compose.yml exec db psql -U app -d app -c '\dt'
```

The first real migration file (`0001_auth.sql`) arrives in step 4.3 — for
now the runner proving it bootstraps and is idempotent is enough.

- [x] 2.7 `deploy-db.yml` — its own workflow, so app merges never touch the
      database. Same join-tailnet + SSH steps as `deploy-web.yml`, but the
      trigger and the command are:

```yaml
on:
  workflow_dispatch:
  push:
    branches: [main]
    paths: ['infra/db/**']
```

```bash
cd ~/vite-plus-bastion && git pull --ff-only
docker compose -f infra/db/compose.yml up -d
```

      Migrations run here too since step 4.3: `db:migrate` executes
      `apps/api/dist/migrate.js` in the api image after the db stack is
      healthy (`--pull always`, so the run never picks the target's stale
      local `:latest`), and pushes touching `apps/api/migrations/**` trigger
      this workflow.

## 3. CI/CD — ship the API on merge

- [x] 3.1 `.dockerignore`: add `.env`. **The repo and the GHCR images are
      public — today `COPY . .` would bake `apps/api/.env` and `infra/.env`
      into the image.**

- [x] 3.2 `apps/api/Dockerfile`: same workspace pattern as
      `apps/web/Dockerfile`, but the runtime runs a server instead of
      serving files (no nginx):

```dockerfile
FROM node:26-alpine AS build
WORKDIR /app

RUN npm install -g pnpm@12.23.0

# monorepo — every workspace package.json must be present, the lockfile covers them all
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY apps/web/package.json apps/web/
COPY apps/api/package.json apps/api/

RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm --filter @vite-bastion/api build

FROM node:26-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules /app/node_modules
COPY --from=build /app/apps/api /app/apps/api
CMD ["node", "apps/api/dist/index.js"]
```

Two companion changes:

- give the file an SPDX header, like every other file in the repo
- in `src/index.ts`, make the `loadEnvFile()` catch **swallow** instead of
  re-throwing: the container has no `.env` file (its variables come from
  compose `env_file`), so re-throwing would crash-loop the image. Local dev
  still fails loudly because `DATABASE_URL` is checked right after.

Local smoke test (on Linux, `--network host` lets the container reach your
local Postgres on `127.0.0.1`):

```bash
docker build -f apps/api/Dockerfile -t vite-plus-bastion-api:local .
docker run --rm --network host --env-file apps/api/.env vite-plus-bastion-api:local
curl localhost:3000/api/health
```

- [x] 3.3 `infra/compose.yml`: add the `api` service (it needs the `data`
      network from 2.1, so the db stack must already be running):

```yaml
api:
  image: ghcr.io/sirerithered/vite-plus-bastion-api:${TAG:-latest}
  container_name: vite-plus-bastion-api
  env_file: .env
  healthcheck:
    test: ['CMD', 'wget', '-qO-', 'http://127.0.0.1:3000/api/health']
    interval: 10s
    timeout: 3s
    retries: 3
  networks:
    - edge
    - data
  restart: unless-stopped
```

and in the `networks:` section at the bottom:

```yaml
data:
  external: true
  name: data
```

**No published port** — only the proxy reaches the API. `env_file: .env`
means `infra/.env` (git-ignored, target only), containing:

```bash
DATABASE_URL=postgresql://app:<the same password>@db:5432/app
```

`db:5432` is the container hostname on the `data` network — never
`localhost` inside a container.

- [x] 3.4 `infra/proxy/route.caddy`: one more block (the project prefix is
      mandatory — the proxy is shared between projects, a bare `/api` would
      collide):

```caddy
handle /vite-plus-bastion/api/* {
	uri replace /vite-plus-bastion ''
	reverse_proxy api:3000
}
```

Fastify then sees plain `/api/*` locally and in production; the web client
calls `${BASE_URL}api/...`.

- [x] 3.5 `deploy-web.yml`: duplicate the `build` job as `build-api` — same
      steps, but `-f apps/api/Dockerfile` and
      `IMAGE=ghcr.io/${GITHUB_REPOSITORY,,}-api` — and change the deploy job
      to `needs: [build, build-api]`. Nothing else: `docker compose up -d
    --pull always` pulls every service in the file.

- [x] 3.6 On the target, **before** the first merge containing 3.1–3.5:

```bash
cd ~/vite-plus-bastion && git pull --ff-only
cp infra/db/.env.example infra/db/.env # then set a real password
docker compose -f infra/db/compose.yml up -d
# infra/.env (target only): DATABASE_URL=postgresql://app:<same password>@db:5432/app
```

If `infra/.env` or the `data` network is missing when the merge lands,
`docker compose up` fails: the site keeps serving the running containers,
but the workflow goes red.

- [x] 3.7 Verify:

```bash
curl localhost:8080/vite-plus-bastion/api/health # through the proxy (edge maps 8080 → 80)
```

then merge to `main` and watch both images build and deploy.

## 4. better-auth — logins

- [x] 4.1 `pnpm --filter @vite-bastion/api add better-auth` — `pg` and
      `@types/pg` are already in from step 2; auth and the app share one pool
- [x] 4.2 `src/shared/infrastructure/auth.ts` with
      `betterAuth({ database: pool })`, mounted through the official Fastify
      catch-all at `/api/auth/*` (better-auth docs → Fastify integration)
- [x] 4.3 Generate the tables: `cd apps/api && npx auth generate`
      (`@better-auth/cli` was renamed to `auth` upstream)
      → move/rename the SQL it writes to `apps/api/migrations/0001_auth.sql`
      → `pnpm --filter @vite-bastion/api db:migrate`
- [x] 4.4 A helper that reads the current session from a request, used on one
      test route to prove protection works
- [x] 4.5 Auth tests need a real database: add a `postgres:18-alpine`
      service container to `quality.yml` (health command `pg_isready`),
      `DATABASE_URL=postgres://app:app@localhost:5432/app` for the job, and
      run `db:migrate` before `test:coverage`
- [x] 4.6 The browser lives under `/vite-plus-bastion` — check the session
      cookie path covers the API routes, then verify sign-up → session →
      protected route with curl

## 5. Contracts — one source of truth for types

- [x] 5.1 Scaffold `packages/contracts`: `package.json` (`@vite-bastion/contracts`,
      private, `type: module`, `build: tsc -p tsconfig.json`), a tsconfig
      extending the base, `src/index.ts`. It builds to `dist/` like any
      workspace library — both consumers resolve the built types. The build
      runs before lint/type-check (`prepare`, `check`, `type-check`, and an
      explicit step in `quality.yml`) because those resolve `dist/*.d.ts`
- [x] 5.2 Wire it in:

```bash
pnpm --filter @vite-bastion/api add "@vite-bastion/contracts@workspace:*"
pnpm --filter @vite-bastion/web add "@vite-bastion/contracts@workspace:*"
```

      then move `Task`, `Tag`, `Priority`, `SubTask`, `Project`, `User` out of
      `apps/web/src/modules/tasks/types/task.types.ts` and delete that file
      (each type is now `z.infer` of its zod schema, so runtime validation and
      compile-time contract cannot drift). Notes: the api workspace dep is
      added with 6.1's first import (knip fails on a declared-but-unused
      dependency), and the module `types/` folder disappeared with the file,
      so the module-structure test now requires the 6 remaining folders

- [x] 5.3 zod schemas next to the types:

```bash
pnpm --filter @vite-bastion/contracts add zod
pnpm --filter @vite-bastion/api add fastify-type-provider-zod
```

      Fastify then validates every request body against them (the validator
      compiler is wired in `buildApp()`; per-route schemas arrive with 6.3's
      endpoints)

## 6. Tasks module — the product work

Front and back alternating, one slice at a time.

- [x] 6.1 Read endpoints for all six entities:

```bash
pnpm --filter @vite-bastion/api add kysely
```

      then switch the web services from the placeholder JSON files to
      `${BASE_URL}api/...`

      Done: `src/shared/infrastructure/db/` holds one file per table plus
      `create-kysely.ts` (a `CamelCasePlugin` query builder over the pool
      better-auth already shares) and `database.ts`;
      `src/modules/tasks/{routes,mappers}.ts` serves the six GET endpoints
      against the contracts; the five placeholder JSON files are deleted
      (`usersPlaceHolder.json` followed once `GET /api/users` landed, see
      6.3).
      The web dev server proxies `${base}api` to `127.0.0.1:3000` — in every
      deployed environment Caddy already does that.
      `tests/tasks.test.ts` skips itself until migration 0002 is in
      `schema_migrations`: CI runs `db:migrate` before the suite, a local
      database that has not migrated does not run it. The mapper unit tests
      (`tests/tasks-mappers.test.ts`) run everywhere.

- [x] 6.2 Live sync: moving tasks and columns between several users over a
      websocket

      Done: migration 0003 (positions as fixed-width text keys, one
      `*_notify()` trigger per table broadcasting `{op, entity, id, project,
      event, to}` on `board_changed`); `modules/realtime/` (one WS per project
      `/api/ws?project=N`, `Map<projectId, Set<socket>>` rooms, heartbeat,
      reconnect backoff); web `use-board-sync` composable (refetch on every
      (re)connect, bounded event-id dedupe, `rememberEvent` anti-echo);
      `PATCH /api/tasks/:id` and `/api/project-columns/:id` move endpoints —
      the client picks the landing spot, `keyBetween` computes the midpoint
      key, columns renumber 1..n in one transaction. The originator's
      `bastion.event_id` GUC rides the trigger so no client applies its own
      move twice. A demo board is seeded straight into the target database
      (not versioned — recreate it if the database is rebuilt).

- [x] 6.3 Then, entity by entity — back: endpoint, zod schema, migration,
      tests; front: creation, modification and deletion forms

      Done, slice by slice: tasks (v0.15.0), project columns (v0.16.0),
      tags (v0.17.0), then projects and users — `POST /api/projects`,
      `POST /api/projects/:id/members` (server-side email lookup,
      migration 0005 `project_members`, idempotent add),
      `GET /api/users` reading the better-auth table (the last placeholder
      JSON file is gone), plus the web project-switcher menu (switch board
      / add a member by email / create a board), the `?project=` query the
      board follows, and the "My projects" page. Left out on purpose:
      project rename/delete and sub-task forms (sub-tasks dropped by
      decision; priorities remain seed data, no CRUD).

## Known risks

- **Merge order**: finish 3.6 on the target before merging 3.1–3.5. A
  missing `infra/.env` or missing `data` network makes `docker compose up`
  fail — the site keeps running on old containers, the workflow goes red
- **Secrets in the image**: without `.env` in `.dockerignore` (3.1) the
  public image would contain your database password
- The SSH step fails → `PC_SSH_KEY` lost its BEGIN/END lines, or `PC_USER` is
  wrong
- The target must be powered on and connected to Tailscale at deploy time,
  and for the site to stay reachable
- `latest` moves on every merge — a serious rollback always uses the SHA tag

## Out of scope for now

- HTTPS / custom domain — Caddy issues certificates by itself once a domain
  exists
- Cloud target — a second deploy job/environment, same images
