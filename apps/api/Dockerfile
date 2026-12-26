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
# the api only imports types from @vite-bastion/contracts (erased by tsc);
# the day a value import lands, packages/contracts must be copied here too,
# because node_modules/@vite-bastion/contracts is a symlink into it
CMD ["node", "apps/api/dist/index.js"]
