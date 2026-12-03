# SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
# SPDX-FileContributor: Azelann Borde
#
# SPDX-License-Identifier: MIT

FROM node:26-alpine AS build
WORKDIR /app

RUN npm install -g pnpm@12.23.0

# monorepo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./

# web app
COPY apps/web/package.json apps/web/

# api app
COPY apps/api/package.json apps/api/

# shared packages
# COPY packages/config-typescript/package.json packages/config-typescript/
# COPY packages/contracts/package.json packages/contracts/

RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm --filter @vite-bastion/web build

# nginx
FROM nginx:alpine
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
