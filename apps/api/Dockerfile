# SPDX-FileCopyrightText: 2026 ts-bastion contributors
# SPDX-FileContributor: EriTheRed aka Azelann Borde <azelann.borde@gmail.com>
#
# SPDX-License-Identifier: MIT

FROM node:26-alpine AS build
WORKDIR /app

RUN npm install -g pnpm@12.23.0

# whole source before install: the root prepare script builds contracts,
# which needs its sources and its dependencies present at the same time
# (node_modules/dist stay out via .dockerignore)
COPY . .
RUN pnpm install --frozen-lockfile
# contracts first: the api type-checks against its dist/*.d.ts
RUN pnpm --filter @vite-bastion/contracts build
RUN pnpm --filter @vite-bastion/api build

FROM node:26-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules /app/node_modules
COPY --from=build /app/apps/api /app/apps/api
# routes.js imports the zod schemas as values: the runtime needs the built
# contracts package (node_modules/@vite-bastion/contracts symlinks into it)
COPY --from=build /app/packages/contracts /app/packages/contracts
CMD ["node", "apps/api/dist/index.js"]
