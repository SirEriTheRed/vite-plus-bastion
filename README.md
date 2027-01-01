<!--
SPDX-FileCopyrightText: 2026 ts-bastion contributors
SPDX-FileContributor: EriTheRed aka Azelann Borde <azelann.borde@gmail.com>

SPDX-License-Identifier: MIT
-->

<div align="center">

<img src=".github/assets/logo.svg" alt="TS Bastion Logo" width="100%" />

# vite-plus-bastion

The strict TypeScript fullstack starter I use as the base for my own projects, and that
anyone else is welcome to clone. Everything is already wired: strict `tsconfig`,
ESLint + formatting, Vitest with coverage thresholds, pre-commit hooks, CI workflows,
release automation, and supply-chain checks. The docs and the checks look like a lot
because the repo is meant to be complete: a fresh clone should already be close to what
a real project needs, so you start by writing code instead of assembling config. If the
strictness feels heavy, the knobs are in `tsconfig.base.json` and `eslint.config.js`.

A demo kanban ships as a working example of the stack: boards, tags, priorities,
subtasks, assignees, projects with members, auth, and realtime updates. It is a demo,
not the product: keep it as a reference or replace it with your own feature.

- **Web**: Vue 3, Vite, Tailwind CSS, reka-ui, PWA, served under a subpath
- **API**: Fastify, Kysely, PostgreSQL (Docker), SQL migrations with their own
  runner, better-auth, WebSocket board updates

[![build](https://img.shields.io/github/actions/workflow/status/SirEriTheRed/vite-plus-bastion/quality.yml?branch=main)](https://github.com/SirEriTheRed/vite-plus-bastion/actions)
[![node](https://img.shields.io/badge/node-%3E%3D26-brightgreen)](https://nodejs.org)
[![license](https://img.shields.io/github/license/SirEriTheRed/vite-plus-bastion)](./LICENSE)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/SirEriTheRed/vite-plus-bastion/badge)](https://scorecard.dev/viewer/?uri=github.com/SirEriTheRed/vite-plus-bastion)
[![REUSE status](https://api.reuse.software/badge/github.com/SirEriTheRed/vite-plus-bastion)](https://api.reuse.software/info/github.com/SirEriTheRed/vite-plus-bastion)

</div>

## Quick start

```bash
git clone https://github.com/SirEriTheRed/vite-plus-bastion.git my-project
cd my-project

# Rename for your project:
# - package.json "name"
# - README title + the [owner]/[repo] URLs in the badges
# - LICENSE holder if it isn't you yet

pnpm install
pnpm run build
pnpm test
```

When you're happy, reset the git history and push to your own remote:

```bash
rm -rf .git && git init && git add . && git commit -m "feat: initial commit"
git remote add origin <your-repo-url>
git push -u origin main
```

The kanban board (`apps/web` plus the API's `tasks` module) is a demo of the stack: keep
it as a reference or replace it with your own feature.

### Serving the web app under a subpath

The web app is built for `/vite-plus-bastion/` and is served by a shared edge
proxy (one Caddy for the whole server, see the next section). The base path is
hardcoded (the CI builds the image, so there is no env file to read it from).
When you clone this template, change it in these places:

1. `apps/web/vite.config.ts` — the `base` constant. It drives asset URLs, the
   router (`createWebHistory(import.meta.env.BASE_URL)`), and the PWA manifest
   (`start_url`/`scope` default to it; icon and screenshot paths are prefixed
   from it).
2. `infra/proxy/route.caddy` — the `handle_path /<your-subpath>/*` route and its
   `reverse_proxy` target, which must equal the web `container_name` in
   `infra/compose.yml`. The edge strips the prefix before forwarding, so
   `apps/web/nginx.conf` needs no change; anything outside the subpath gets the
   edge's 404.
3. `infra/compose.yml` — the image `ghcr.io/<owner>/<repo>-web` must match your
   GitHub repository name (the build workflow derives `<repo>-web` from
   `GITHUB_REPOSITORY`).
4. `.github/workflows/deploy-web.yml` — the `~/<repo>` directory and the
   `~/edge/routes/<repo>.caddy` copy target in the SSH deploy command, plus the
   `PC_USER`, `PC_HOST`, `PC_SSH_KEY`, and `TAILSCALE_AUTH_KEY` secrets.

Nothing else needs touching: Vite rewrites the `index.html` links at build time
from `base`, and the service worker registration follows `base` automatically.

Verify after a build:

```bash
pnpm run build
grep -o '/vite-plus-bastion/[^"]*' apps/web/dist/index.html | head
cat apps/web/dist/manifest.webmanifest
```

### Add a project to the same server

Every project joins the same Docker network and the same edge proxy on port
8080, so there is no port to coordinate: each app lives at
`http://<server>:8080/<subpath>/`.

The edge is set up once, from any clone of this template:

```bash
mkdir -p ~/edge && cp -r infra/edge/. ~/edge/
cd ~/edge && docker compose up -d
```

Then, for each new project:

1. Clone the template and apply the subpath checklist above (base, route file,
   image name, workflow paths).
2. Push to GitHub and add the `PC_USER`, `PC_HOST`, `PC_SSH_KEY`, and
   `TAILSCALE_AUTH_KEY` secrets to that repository.
3. Clone the repository once on the server (`git clone <url> ~/other-app`) —
   the workflow only ever runs `git pull`.
4. Push to `main`. The workflow builds the image, starts the web container on
   the `edge` network, copies `route.caddy` to `~/edge/routes/<repo>.caddy`, and
   reloads Caddy.

To remove a project again, delete its file from `~/edge/routes/` and run
`docker exec edge-caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile`.

## Commands you'll actually use

| Command                  | What it does                                                                                    |
| ------------------------ | ----------------------------------------------------------------------------------------------- |
| `pnpm run dev`           | `pnpm -r --parallel dev`, each package's dev watcher (tsx for the API, Vite for the web app)    |
| `pnpm run build`         | compile each package's `src/` to `dist/`                                                        |
| `pnpm test`              | run the tests once (Vitest)                                                                     |
| `pnpm run test:coverage` | run tests with coverage; 80% thresholds are enforced                                            |
| `pnpm run lint`          | ESLint; add `:fix` to autofix                                                                   |
| `pnpm run format`        | `vp fmt` (oxfmt), write mode                                                                    |
| `pnpm run check`         | the local stand-in for the CI gate: lint, types, format, filenames, dead code, dependency rules |
| `pnpm run release:dry`   | preview what semantic-release would do, without publishing                                      |

Every script, when to reach for it, and what breaks if you remove the tool behind it is
in [docs/tooling.md](docs/tooling.md).

## Tooling

| Category      | Tool / Config                                                                                                                         | Version / Detail     |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| Language      | TypeScript strict (`strict`, `verbatimModuleSyntax`, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `skipLibCheck: false`) | `6.0.3`              |
| Lint          | ESLint flat config + `typescript-eslint` (strict + stylistic type-checked), `unicorn`, `sonarjs`, `security`, `import-x`              | `^10` / `^8`         |
| Format        | oxfmt via `vp fmt` (`semi`, `singleQuote`, `tabWidth: 2`, `printWidth: 100`)                                                          | `1.11.1`             |
| Tests         | Vitest (`globals: true`) + `@vitest/coverage-v8`, 80% thresholds for lines/functions/branches/statements                              | `5.0.5`              |
| Dead code     | Knip                                                                                                                                  | `^6.42`              |
| Dependencies  | dependency-cruiser (`err-long`, `no-circular`, `no-orphans`, `no-non-package-json`)                                                   | `^18.7`              |
| Git hooks     | Husky + lint-staged + commitlint (`@commitlint/config-conventional`)                                                                  | `^9` / `^17` / `^21` |
| Release       | semantic-release (`@semantic-release/changelog`, `@semantic-release/git`, `@semantic-release/npm`)                                    | `^25`                |
| Documentation | TypeDoc + `typedoc-plugin-markdown` (outputs to `docs/api/`)                                                                          | `^0.28` / `^4`       |
| Spell check   | CSpell                                                                                                                                | `^10`                |
| Filename      | ls-lint (`.ls-lint.yml`, `kebab-case`)                                                                                                | `2.3.2`              |
| Workflow lint | actionlint (`actionlint -color` + shellcheck)                                                                                         | `1.7.12`             |

## Prerequisites

- Node.js `>=26` (`.nvmrc` pins the major I develop against), pnpm `>=10`
- Git `>=2.40`

### External tools (manual installation required)

These tools are not in `package.json` and must be installed separately if you want to run
their scripts locally. CI installs its own copies where needed.

| Tool                    | Role in project                                  | Install                                                                                                                   | When required?                                                     |
| ----------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| **Go** `>=1.21`         | Compiles / installs `osv-scanner` locally        | <https://go.dev/dl/> or `brew install go` / `apt install golang`                                                          | `pnpm run osv*` locally; not needed in CI                          |
| **osv-scanner**         | Vulnerability scanning (`pnpm run osv`)          | `go install github.com/google/osv-scanner/v2/cmd/osv-scanner@latest` then `export PATH=$PATH:$(go env GOPATH)/bin`        | `pnpm run osv`, `osv:html` locally; in CI via GitHub action        |
| **zizmor** `>=1.30`     | GitHub Actions security audit                    | `cargo install zizmor` · `pipx install zizmor` · `brew install zizmor` · binary at `github.com/woodruffw/zizmor/releases` | `pnpm run zizmor` locally; in CI via GitHub action                 |
| **actionlint** `1.7.12` | Linter for GitHub Actions workflows + shellcheck | `go install github.com/rhysd/actionlint/cmd/actionlint@latest` · `brew install actionlint` · script download              | `pnpm run actionlint` locally (or `pnpm run actionlint:docker`)    |
| **reuse** `>=6.2`       | REUSE / SPDX compliance check                    | `pipx install reuse` · `pip install reuse`                                                                                | `pnpm run reuse`, `pnpm run reuse:annotate` locally; checked in CI |
| **Graphviz** (`dot`)    | Generates `dependency-graph.svg`                 | `brew install graphviz` / `apt install graphviz` / <https://graphviz.org/download/>                                       | `pnpm run depcruise:graph` only                                    |
| **Git** `>=2.40`        | Husky hooks, conventional commits, releases      | <https://git-scm.com/downloads>                                                                                           | always                                                             |

Verify locally:

```bash
go version && osv-scanner --version && zizmor --version && reuse --version && dot -V
```

## Dependency graph

Architecture rules are defined in [`.dependency-cruiser.cjs`](./.dependency-cruiser.cjs)
(`no-circular`, `no-orphans`, `no-non-package-json`, `not-to-dev-dep`, …). Verify with:

```bash
pnpm run depcruise
```

Generate the graph with `dependency-cruiser` + Graphviz (`dot`):

```bash
pnpm run depcruise:graph
```

![Dependency graph](./dependency-graph.svg)

The SVG is committed and automatically refreshed on pre-commit when `apps/`, `packages/` or
`.dependency-cruiser.cjs` is staged (if Graphviz `dot` is installed).

## What CI runs

`quality.yml` (PRs to `main`, pushes to `develop`): REUSE headers, lockfile lint, contracts
build, ESLint, package.json lint, filename lint, spell check, secret scan, format check,
editorconfig, package sort, type checks for source and tests, `test:coverage`, knip,
dependency-cruiser.
Commit messages are validated by commitlint. A separate audit job runs `pnpm audit`,
osv-scanner (SARIF uploaded to code scanning), and uploads SBOM artifacts.

Other workflows lint the workflow files themselves (actionlint, zizmor), run CodeQL with
`security-extended`, and publish an OpenSSF Scorecard.

These jobs fail their own runs. Whether any of them block a merge is branch protection
config on your GitHub repo, not something the template can set for you.

## Publishing and provenance

Out of the box this repo does not publish to npm: `package.json` has `private: true` and
`.releaserc.json` has `npmPublish: false`. Releases still happen on push to `main`.
semantic-release opens a `release/vX.Y.Z` branch and prints a one-click PR link in the
workflow summary. You open that PR (a bot-created one wouldn't trigger the required
checks), merge it once green, and the release job tags, updates the changelog, and
attests `dist/**` plus the SBOMs with Sigstore via `actions/attest-build-provenance`.
Check an attestation with:

```bash
gh attestation verify --owner <owner> dist/index.js
```

If you want to publish to npm with provenance, three manual steps:

1. `package.json`: set `private` to `false`.
2. `.releaserc.json`: set `npmPublish` to `true` (or delete the option; `true` is the default).
3. On npmjs.com, add a Trusted Publisher pointing at this repo and `release.yml`.
   Releases then publish through OIDC with npm provenance. No `NPM_TOKEN` needed.

Steps 1 and 2 are in the repo. Step 3 lives on npm's side and can only be done by hand.

## Documentation

- [docs/](./docs): hand-written guides, starting with the [tooling reference](docs/tooling.md)
- `docs/api/`: API reference generated from TSDoc (`pnpm run docs`); regenerate and commit
  it when the public API changes. Releases regenerate it automatically.
- `reports/docs/`: the same docs as a browsable HTML site (`pnpm run docs:html`, gitignored)
- [`dependency-graph.svg`](./dependency-graph.svg) at the root (`pnpm run depcruise:graph`,
  also refreshed by the pre-commit hook when `apps/` or `packages/` change)

## Contributing

Setup, conventions, and the PR flow are in [CONTRIBUTING.md](./CONTRIBUTING.md); the
[Code of Conduct](./CODE_OF_CONDUCT.md) covers behavior. Commit messages follow
conventional commits, and `pnpm run commit` walks you through one.

### Contributors

![Contributors](https://contrib.rocks/image?repo=SirEriTheRed/vite-plus-bastion)

## Contact

- Discord: `@sirerithered`
- GitHub: [SirEriTheRed](https://github.com/SirEriTheRed)
- Issues: [SirEriTheRed/vite-plus-bastion/issues](https://github.com/SirEriTheRed/vite-plus-bastion/issues)
- Discussions: [SirEriTheRed/vite-plus-bastion/discussions](https://github.com/SirEriTheRed/vite-plus-bastion/discussions)

## License

[MIT](./LICENSE)
