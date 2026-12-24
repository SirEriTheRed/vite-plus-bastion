# SPDX-FileCopyrightText: 2026 ts-bastion contributors
# SPDX-FileContributor: EriTheRed aka Azelann Borde <azelann.borde@gmail.com>
#
# SPDX-License-Identifier: MIT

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
