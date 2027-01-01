<!--
SPDX-FileCopyrightText: 2026 ts-bastion contributors
SPDX-FileContributor: EriTheRed aka Azelann Borde <azelann.borde@gmail.com>

SPDX-License-Identifier: MIT
-->

# vite-plus-bastion: agent guide

## CI/CD pipelines

- `.github/workflows/quality.yml` runs on `workflow_call` (from `release.yml`), push to
  `develop`, and pull_request to `main`. Jobs:
  - `check` (required): REUSE compliance (`fsfe/reuse-action@v6`, SHA-pinned, right after
    checkout) → `contracts build` → `lint` → `lint:package` → `ls-lint` → `lint:spell` →
    `secretlint` → `format:check` → `pnpm run editorconfig` (devDependency binary, not the
    GitHub action) → `package:sort --check` → `type-check` → `type-check:tests` →
    `test:coverage` → `knip` → `depcruise`
  - `commitlint` (required): validates the commit range (`--from/--to` on PR, `--last` on
    push) with `commitlint.config.cjs`
  - `audit`: `pnpm audit --prod --audit-level high` (blocking, production dependencies)
    plus full-tree `pnpm audit --audit-level critical` (reports all findings, blocks on
    Critical) → `google/osv-scanner-action` SARIF (`continue-on-error: true`, so it never
    gates a merge; known unfixable dev-only findings are suppressed by ID in
    `osv-scanner.toml`, with pending upstream fixes tracked in `TODO.md`) → Security >
    Code scanning + `sbom:all` artifacts + depcruiser HTML + OSV SARIF artifacts +
    `pnpm audit signatures` (informational, `continue-on-error: true`, artifact
    `reports/audit-signatures.txt`, not in required checks)
- `.github/workflows/actionlint.yml`: `rhysd/actionlint` v1.7.12 (download script) plus
  shellcheck (`-pyflakes=""`), blocking on push (main/develop), pull_request (main),
  `workflow_dispatch`, and `workflow_call`
- `.github/workflows/zizmor.yml`: `zizmorcore/zizmor-action@v0.6.4` → SARIF → Security >
  Code scanning on push (main/develop), PR (main), schedule `0 4 * * 1`,
  `workflow_dispatch`, and `workflow_call`; the action always exits 0 (SARIF), so blocking
  happens through the Code Scanning branch protection ruleset (Require code scanning
  results, `zizmor`)
- `.github/workflows/codeql.yml`: CodeQL `javascript-typescript` (`security-extended`) on
  push/PR (main, master), schedule `0 4 * * 1`, and `workflow_dispatch`
- `.github/workflows/scorecard.yml`: OpenSSF Scorecard (`ossf/scorecard-action` v2.4.4) →
  SARIF → Security > Code scanning; triggers on `branch_protection_rule`, push (main),
  schedule `26 7 * * 2`, and `workflow_dispatch`
- `.github/workflows/release.yml`: after quality passes, runs `pnpm run build` +
  `pnpm run docs` (docs regenerate at release time and are committed with the release via
  `@semantic-release/git`; the per-PR docs job was removed) + `pnpm run sbom:all` +
  attestations (Sigstore via `actions/attest-build-provenance@v4.2.2`) + `pnpm run release`
  (semantic-release) on push to main. The workflow does not open the `release/vX.Y.Z` PR
  itself: a PR created with `GITHUB_TOKEN` triggers no `pull_request` workflows, so its
  required checks would never report. Instead it pushes the branch, prints a one-click
  "Open PR" link and release notes in the run summary for a human to open (their event
  runs all checks), enables auto-merge if the PR already exists, and dispatches `codeql.yml`
  on the release branch so SARIF attaches to the PR head

## Commands

| Command                          | Action                                                                                                                                      |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm run build`                 | `pnpm -r build`, compiles each package's `src/` → `dist/`                                                                                   |
| `pnpm run clean`                 | `pnpm -r clean`, removes each package's build output                                                                                        |
| `pnpm run cleanup`               | `rm -rf dist reports .nyc_output tmp temp .cache *.tsbuildinfo && pnpm -r cleanup`                                                          |
| `pnpm run check`                 | aggregate local gate: contracts build → lint → lint:package → type-check(+tests) → format:check → editorconfig → ls-lint → knip → depcruise |
| `pnpm run dev`                   | `pnpm -r --parallel dev`, every package's dev script concurrently                                                                           |
| `pnpm run type-check`            | `pnpm --filter @vite-bastion/contracts build && pnpm -r type-check` (contracts must be built first: consumers resolve its `dist/*.d.ts`)    |
| `pnpm run type-check:tests`      | contracts build first, then `pnpm -r type-check:tests`, `tsc --noEmit -p tsconfig.test.json` per package (source + tests)                   |
| `pnpm run lint`                  | `eslint .` (flat config, strict type-checked)                                                                                               |
| `pnpm run lint:fix`              | `eslint . --fix`                                                                                                                            |
| `pnpm run lint:package`          | `npmPkgJsonLint .`, `package.json` convention lint                                                                                          |
| `pnpm run format`                | `vp fmt`                                                                                                                                    |
| `pnpm run format:check`          | `vp fmt --check`                                                                                                                            |
| `pnpm run editorconfig`          | `editorconfig-checker`, whitespace, EOL, charset rules                                                                                      |
| `pnpm run editorconfig:docker`   | `docker run --rm --volume=$PWD:/check mstruebing/editorconfig-checker`                                                                      |
| `pnpm run lint:spell`            | `cspell lint "**/*.{ts,md,json}"`, spell-check source and docs                                                                              |
| `pnpm run ls-lint`               | `ls-lint`, filename/dir linter (`kebab-case`, `.ls-lint.yml`)                                                                               |
| `pnpm run package:sort`          | `sort-package-json`, normalizes `package.json` (`--check` in CI)                                                                            |
| `pnpm run licenses`              | `license-checker`, lists licenses of npm dependencies                                                                                       |
| `pnpm run secretlint`            | `secretlint "**/*"`, scans the repo for hardcoded secrets                                                                                   |
| `pnpm run secretlint:mask`       | `secretlint --maskSecrets "**/*"`, same, secrets masked in output                                                                           |
| `pnpm test`                      | `pnpm -r test`, fast without coverage (80% thresholds via `pnpm run test:coverage`)                                                         |
| `pnpm run test:coverage`         | `pnpm -r test:coverage` → `apps/api/reports/coverage/` (80% thresholds)                                                                     |
| `pnpm run test:coverage:watch`   | `pnpm -r test:coverage:watch`, watch with coverage                                                                                          |
| `pnpm run test:watch`            | `pnpm -r test:watch`, watch mode                                                                                                            |
| `pnpm run test:ui`               | `pnpm -r test:ui`, browser UI                                                                                                               |
| `pnpm run osv`                   | `osv-scanner scan source -r .`, blocking (exit 1 on vuln)                                                                                   |
| `pnpm run osv:html`              | `osv-scanner --format html --output-file reports/osv-report.html`, blocking + HTML                                                          |
| `pnpm run osv:html:force`        | same as `osv:html` but non-blocking (`\|\| true`) for local use                                                                             |
| `pnpm run sbom`                  | `pnpm sbom --sbom-format spdx --lockfile-only` → `reports/sbom/sbom.spdx.json` (GitHub)                                                     |
| `pnpm run sbom:cyclonedx`        | `pnpm sbom --sbom-format cyclonedx --lockfile-only` → `reports/sbom/sbom.cyclonedx.json`                                                    |
| `pnpm run sbom:all`              | `pnpm run sbom && pnpm run sbom:cyclonedx`                                                                                                  |
| `pnpm run zizmor`                | `zizmor .`, GitHub Actions audit (requires `zizmor`); CI via `zizmorcore/zizmor-action@v0.6.4` → SARIF → Code scanning                      |
| `pnpm run zizmor:sarif`          | `zizmor --format sarif . > reports/zizmor.sarif`, local SARIF preview (non-blocking)                                                        |
| `pnpm run actionlint`            | `actionlint -color`, lints workflow files + shellcheck (blocking)                                                                           |
| `pnpm run actionlint:docker`     | `docker run --rm -v $(pwd):/repo --workdir /repo rhysd/actionlint:1.7.12 -color`, same sans Go via Docker                                   |
| `pnpm run codeql`                | `bash scripts/codeql-scan.sh`, runs CodeQL queries locally                                                                                  |
| `pnpm run reuse`                 | `reuse lint`, REUSE/SPDX compliance (requires `reuse`); CI via `fsfe/reuse-action@v6` (blocking)                                            |
| `pnpm run reuse:annotate`        | `bash scripts/reuse-annotate.sh`, adds missing SPDX headers; review `git diff` before committing                                            |
| `pnpm run audit:signatures`      | `pnpm audit signatures`, strict Sigstore verify (exits non-zero on missing/invalid)                                                         |
| `pnpm run audit:signatures:warn` | `pnpm audit signatures \|\| true`, non-blocking wrapper for CI (always exit 0)                                                              |
| `pnpm run depcruise`             | `depcruise apps packages --output-type err-long`, dependency rules (blocking)                                                               |
| `pnpm run depcruise:html`        | `depcruise apps packages --output-type err-html` → `reports/depcruiser/index.html`                                                          |
| `pnpm run depcruise:graph`       | `depcruise apps packages --include-only '^(apps\|packages)/' --output-type dot \| dot -T svg > dependency-graph.svg` (requires Graphviz)    |
| `pnpm run docs`                  | `rm -rf docs/api && typedoc` → `docs/api/*.md` (markdown, committed; hand-written guides live next to it in `docs/`)                        |
| `pnpm run docs:html`             | `typedoc --options typedoc.html.json` → `reports/docs/index.html` (HTML, gitignored)                                                        |
| `pnpm run docs:watch`            | `typedoc --watch`                                                                                                                           |
| `pnpm run knip`                  | `knip`, dead-code analysis                                                                                                                  |
| `pnpm run analyze`               | alias for `knip`                                                                                                                            |
| `pnpm run commit`                | `cz`, commitizen interactive conventional-commit prompt                                                                                     |
| `pnpm run prepare`               | `husky && pnpm --filter @vite-bastion/contracts build`, installs git hooks and builds contracts (runs on `pnpm install`)                    |
| `pnpm run release`               | `semantic-release`                                                                                                                          |
| `pnpm run release:dry`           | `semantic-release --dry-run`                                                                                                                |

### External tools (not in `package.json`)

`reuse` (>=6.2), `zizmor`, `actionlint`, `osv-scanner`, `dot` (Graphviz), Go, and Docker
are not npm dependencies. Install them separately (README → _External Tools (Manual
Installation Required)_) or use the `*:docker` variants. CI installs its own copies
(`fsfe/reuse-action`, `zizmorcore/zizmor-action`, `rhysd/actionlint`,
`google/osv-scanner-action`). `knip.json` → `ignoreBinaries` declares the local-only
binaries: `actionlint`, `dot`, `osv-scanner`, `reuse`, `zizmor`.

## Workflow

- **Never push, merge or release without explicit authorization**: committing
  locally is fine, but `git push`, `gh pr merge`, `gh workflow run`, and anything
  that triggers semantic-release require the user to say so first — every push to
  `main` deploys the target and may cut a release, so a green CI, a TODO item or an
  earlier session note is never authorization. Present the branch and the diff, then
  wait for an explicit "push" / "merge" / "release".
- Pre-commit (`.husky/pre-commit`, executed by husky as `sh -e`), in order:
  - REUSE auto-annotate: for every newly staged file (`--diff-filter=A`, excluding
    `LICENSE`, `LICENSES/**`, `*.license`, `REUSE.toml`, `docs/**`, and the trivial
    dotfiles declared in `REUSE.toml`), runs
    `reuse annotate --copyright "ts-bastion contributors" --license MIT --fallback-dot-license --skip-existing`
    and re-stages it. Fail-soft: prints a notice and continues when `reuse` is not
    installed locally or when annotation fails. CI (`fsfe/reuse-action@v6`) is the real
    gate.
  - lint-staged: `eslint --fix` + `vp fmt` on staged `*.{js,ts}` and `*.md`,
    `vp fmt` on `*.json`, `pnpm run type-check` on `*.ts`,
    `pnpm run lint:package` + `pnpm run package:sort` on `package.json`,
    `secretlint` on every staged file, and
    `actionlint` on `.github/workflows/*.{yml,yaml}` when the binary is installed.
  - `pnpm exec ls-lint || true`, a non-blocking filename check.
  - Regenerates `dependency-graph.svg` when `apps/**/src/**` or `.dependency-cruiser.cjs` is
    staged and Graphviz `dot` is available.
- Commit messages: conventional commits enforced via commitlint
  (`@commitlint/config-conventional`); `pnpm run commit` opens the commitizen prompt.
- Licensing (REUSE): every tracked file carries an SPDX header. `REUSE.toml` declares
  coverage for `docs/**` and for the trivial dotfiles (`.nvmrc`, `.gitignore`,
  `.gitattributes`, `.editorconfig`, `.npmrc`, `.prettierignore`, `.ls-lint.yml`,
  `pnpm-lock.yaml`); JSON and other comment-less files use `*.license` sidecars, and
  `LICENSES/MIT.txt` holds the license text. Verify with `pnpm run reuse`; backfill missing
  headers with `pnpm run reuse:annotate`.
- Recommended local order: `pnpm run lint` → `pnpm run type-check` → `pnpm run format:check`
  → `pnpm run ls-lint` → `pnpm run reuse` → tests.

## Architecture

- pnpm workspace (`pnpm-workspace.yaml`): `apps/*` holds the deployable apps (`apps/api`,
  `apps/web`), `packages/*` holds shared libraries. The root
  `package.json` is tooling + orchestration only and declares no runtime code.
- Root scripts delegate with `pnpm -r <script>`: a package only defines the scripts it
  has, and pnpm skips the rest. Add a package by dropping a `package.json` into `apps/`.
- `apps/api` is the TypeScript API (ESM, `type: "module"`). Its entrypoint `src/index.ts`
  boots the Fastify app (`buildApp`), starts the realtime board listener, and listens on
  port 3000.
- The root `tsconfig.base.json` is the shared **strict** base every package `extends`: it holds
  the strictness flags and module plumbing, plus `noEmit: true` so a stray `tsc` cannot
  emit. Each app keeps its own `module`/`moduleResolution` (`NodeNext` for the API,
  `bundler` for a Vite app), `types`, `lib`, `rootDir`/`outDir` and `include`/`exclude` —
  `apps/api` sets `noEmit: false` for its build.
- Each package declares its own dependencies; the root keeps only build/quality tooling.

## Orphaned / stale

- `dist/` is build output (regenerate with `pnpm run build`, remove with `pnpm run clean`);
  it lives per package (`apps/api/dist/`) and goes stale after that package's `src/` changes.
- `docs/api/` is generated by TypeDoc markdown (`pnpm run docs`); it is committed and must
  never be hand-edited. Hand-written guides live in `docs/` (see `docs/tooling.md`).
  `reports/docs/` is the HTML variant (`pnpm run docs:html`), gitignored.
- `reports/` is the gitignored folder for all HTML/sites not committed (coverage, sbom,
  osv-report.html, docs html, depcruiser); `pnpm run cleanup` removes the root one and
  each package's (`apps/api/reports/`, where coverage lands). `dependency-graph.svg` stays
  at the root (referenced in README), and `reports/sbom/` contains `sbom.spdx.json`
  (GitHub) plus `sbom.cyclonedx.json`.
- `coverage/` is obsolete (it moved to `reports/coverage/`) but stays in `.gitignore` for
  compatibility.

## Style conventions

- Filenames are kebab-case, enforced by `ls-lint` (`.ls-lint.yml`) and
  `unicorn/filename-case`.
- No default exports (`import/no-default-export: error`).
- Type-only imports use `import type`
  (`@typescript-eslint/consistent-type-imports` with `prefer: "type-imports"`).
- Import order runs builtin → external → internal → parent → sibling → index, grouped
  with newlines and alphabetized.
- Formatting: oxfmt (via `vp fmt`), configured in `vite.config.ts` (`fmt`): semi, singleQuote, tabWidth 2, trailingComma es5, printWidth 100.
- No abbreviations: `unicorn/name-replacements: ["error", { allowList: { i: true, j: true } }]`
  enforces verbose names (it replaced the deprecated `prevent-abbreviations`).
- Naming convention (`@typescript-eslint/naming-convention: error`): `variable/parameter/method`
  → `camelCase` (a `const` variable may be `UPPER_CASE`), `function` → `camelCase`,
  `typeLike` → `PascalCase`, `enumMember` → `PascalCase`, `typeParameter` → `PascalCase`
  with prefix `T`, `property` → `camelCase` strict, and a `boolean`
  `variable/parameter` → `camelCase` with prefix `is|has|should|can|was|did`.
- Function verb (`@typescript-eslint/naming-convention: warn` on `**/*.ts`): a `function`
  must match `^(get|create|fetch|update|delete|find|build|parse|format|validate|handle|set|remove|add|is|has|should|can).+`.
  This lives in a separate `warn` block to work around the one-severity-per-selector limit.

## tsconfig quirks

- `verbatimModuleSyntax: true`: use `import type` for type-only imports and `.js`
  extensions in relative imports.
- `skipLibCheck: true`: third-party `.d.mts` are skipped — better-auth declares
  DOM globals (`HeadersInit`, `JsonWebKey`) and a `bun:sqlite` import that do not
  exist in this Node project; our own sources are still fully checked.
- `exactOptionalPropertyTypes: true`: you cannot assign `undefined` to an optional
  property.
- `noUncheckedIndexedAccess: true`: indexed access returns `T | undefined`.
- Root `tsconfig.base.json` is the shared strict base: it holds the strictness flags plus
  `noEmit: true`, and every package `extends` it. Packages only declare what differs
  (`module`, `moduleResolution`, `types`, `lib`, `rootDir`/`outDir`, `include`/`exclude`) —
  never re-declare the strictness flags in a package.
- Test files stay out of each package's main `tsconfig.json`; use
  `apps/api/tsconfig.test.json` for test type-checking (`pnpm run type-check:tests`).
- `tsconfig.test.json` adds `vitest/globals` types and disables unused-variable errors
  for test convenience.

## Testing

- Tests use Vitest with `globals: true` (describe/it/expect are available without
  imports).
- Coverage thresholds are 80% for lines, functions, branches, and statements.
- API suites live in `apps/api/tests/`; web suites are colocated under `apps/web/src/**`
  (plus `apps/web/tests/`).
- Run the suite with `pnpm test` or `pnpm exec vitest run`.
