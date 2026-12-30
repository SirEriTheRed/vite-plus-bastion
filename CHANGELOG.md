# Changelog

All notable changes to this project will be documented in this file. See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [0.17.1](https://github.com/SirEriTheRed/vite-plus-bastion/compare/v0.17.0...v0.17.1) (2026-12-30)

### Bug Fixes

- **web:** resolve card tag chips from the shared realtime-refreshed list ([3af6a3a](https://github.com/SirEriTheRed/vite-plus-bastion/commit/3af6a3a73c84863fdf42ed0ccec959633127da19))

# [0.17.0](https://github.com/SirEriTheRed/vite-plus-bastion/compare/v0.16.0...v0.17.0) (2026-12-30)

### Bug Fixes

- **web:** show the task tags as read-only pills in the edit drawer ([f9d1221](https://github.com/SirEriTheRed/vite-plus-bastion/commit/f9d1221925bab6348f17a1670643cd8030dec2da))
- **web:** stack the manage-tags drawer above the drawer it was opened from ([739f5d5](https://github.com/SirEriTheRed/vite-plus-bastion/commit/739f5d50daf9ff9c9f0d4cc8094fe89a0fa5427c))
- **web:** style the tag chips and toggles like the priority pill ([2ed55d7](https://github.com/SirEriTheRed/vite-plus-bastion/commit/2ed55d716f5ef98ad181e84d537c6e7718384499))
- **web:** toggle tags in the edit drawer and auto-assign tags created from Manage ([99738c5](https://github.com/SirEriTheRed/vite-plus-bastion/commit/99738c5a3161f6bdb1a3f4682b1c97f39a88bfe6))

### Features

- **api:** tag creation, rename and deletion with realtime broadcast ([714f4c3](https://github.com/SirEriTheRed/vite-plus-bastion/commit/714f4c3b5425da1a163efbac3d8a17c3f762669a))
- **web:** manage tags from the task forms with a tags drawer ([dcbe72e](https://github.com/SirEriTheRed/vite-plus-bastion/commit/dcbe72e5e47c19f025e35484bad204b953951ee1))

# [0.16.0](https://github.com/SirEriTheRed/vite-plus-bastion/compare/v0.15.2...v0.16.0) (2026-12-29)

### Bug Fixes

- align Vite Plus core catalog version ([ae31043](https://github.com/SirEriTheRed/vite-plus-bastion/commit/ae31043af1c5b92d9a31ae667aef685b2b2ec0d4))
- **api:** anglicize the task creation test fixture ([c63eaed](https://github.com/SirEriTheRed/vite-plus-bastion/commit/c63eaed67cba46b1795853412adc20623a4747c0))
- spell check pass on the column fixtures and comments ([da5908d](https://github.com/SirEriTheRed/vite-plus-bastion/commit/da5908d4d365b8c1c67741e3adb5896b77aed1a1))
- **web:** add-column button flows after the columns instead of clipping them ([9bb5079](https://github.com/SirEriTheRed/vite-plus-bastion/commit/9bb5079acf799fe662860dc7f8bd41c58913199a))
- **web:** bare-text add-column button pinned right on desktop, below on mobile ([7633a22](https://github.com/SirEriTheRed/vite-plus-bastion/commit/7633a220cae8dd107306c10c3c7cd1c095d10a3d))
- **web:** match the add-column button to the add-card button ([95be8f0](https://github.com/SirEriTheRed/vite-plus-bastion/commit/95be8f0732370a021d9834584204590a3c3df526))
- **web:** size the column actions trigger like the add-task button ([936217d](https://github.com/SirEriTheRed/vite-plus-bastion/commit/936217d28946f62c753f902d70a81cce178376bb))

### Features

- **api:** create, rename and delete project columns ([98c9da8](https://github.com/SirEriTheRed/vite-plus-bastion/commit/98c9da8a5fd798517a2ecf1fe7f3d0a32ef45e6e))
- **web:** column kebab menu, create button and manage drawer ([70c6592](https://github.com/SirEriTheRed/vite-plus-bastion/commit/70c6592305d9613a99bbf52d770efda6067ea5d7))

## [0.15.2](https://github.com/SirEriTheRed/vite-plus-bastion/compare/v0.15.1...v0.15.2) (2026-12-29)

### Bug Fixes

- **tasks:** keep mutations working on the plain-HTTP production host ([5a79c7c](https://github.com/SirEriTheRed/vite-plus-bastion/commit/5a79c7c7dce0828d5cb72f447a0461394fcf6184))

## [0.15.1](https://github.com/SirEriTheRed/vite-plus-bastion/compare/v0.15.0...v0.15.1) (2026-12-29)

### Bug Fixes

- **api:** ship the built contracts package in the docker image ([23049e1](https://github.com/SirEriTheRed/vite-plus-bastion/commit/23049e1da0ed12dadae62782cfcc2e455d473f03))
- **tasks:** resolve the dragged card from the Sortable end event, not a diff guess ([2ce45fa](https://github.com/SirEriTheRed/vite-plus-bastion/commit/2ce45fa78f7be75a044b238bc73fbaddba69e0e6))
- **tasks:** spell neighbor with the dictionary's US spelling ([f3380f3](https://github.com/SirEriTheRed/vite-plus-bastion/commit/f3380f30287f3d2ef7b52bb8414535aff8296d15))

# [0.15.0](https://github.com/SirEriTheRed/vite-plus-bastion/compare/v0.14.0...v0.15.0) (2026-12-29)

### Features

- **tasks:** card actions with edit drawer, delete confirm and column add button ([a019b83](https://github.com/SirEriTheRed/vite-plus-bastion/commit/a019b8344915c4f4c5c372ae46bc09e5b1a230c3))
- **tasks:** create and edit endpoints with zod contracts ([12e358e](https://github.com/SirEriTheRed/vite-plus-bastion/commit/12e358e75ec425ee379a3ee9f8eacb3d56672860))
- **web:** create-task modal with full form fields ([755c1f9](https://github.com/SirEriTheRed/vite-plus-bastion/commit/755c1f993a7f3736e28ed02fe3fa9ea6541b3073))

# [0.14.0](https://github.com/SirEriTheRed/vite-plus-bastion/compare/v0.13.0...v0.14.0) (2026-12-28)

### Features

- **realtime:** drag-and-drop moves with live socket updates ([47d55ec](https://github.com/SirEriTheRed/vite-plus-bastion/commit/47d55ec66b1d7cd777047301148f3ff7514cc0b8))

# [0.13.0](https://github.com/SirEriTheRed/vite-plus-bastion/compare/v0.12.0...v0.13.0) (2026-12-27)

### Features

- **realtime:** board sync composable for the web client ([424e861](https://github.com/SirEriTheRed/vite-plus-bastion/commit/424e861ff85a568573d20508a9ef18a64ec67328))

# [0.12.0](https://github.com/SirEriTheRed/vite-plus-bastion/compare/v0.11.0...v0.12.0) (2026-12-27)

### Features

- **realtime:** websocket transport for board changes ([26d8e53](https://github.com/SirEriTheRed/vite-plus-bastion/commit/26d8e5309f2dc57c7d6069f3b7fcb83d20ed8423))

# [0.11.0](https://github.com/SirEriTheRed/vite-plus-bastion/compare/v0.10.0...v0.11.0) (2026-12-27)

### Features

- **realtime:** board notify triggers and string task positions ([33ead46](https://github.com/SirEriTheRed/vite-plus-bastion/commit/33ead46282f14f9e582503b749a3a894b9f5ed56))

# [0.10.0](https://github.com/SirEriTheRed/vite-plus-bastion/compare/v0.9.0...v0.10.0) (2026-12-26)

### Bug Fixes

- **contracts:** changed contract's user id to a string to match the database (better-auth) format ([cb3f8ea](https://github.com/SirEriTheRed/vite-plus-bastion/commit/cb3f8ea7f2f1869ae78f97c697914ca81af3e79e))

### Features

- **tasks:** read endpoints for the six entities (6.1) ([83fbc4d](https://github.com/SirEriTheRed/vite-plus-bastion/commit/83fbc4dd0514d5d2fd5b86fafb19d3e093b39cef))

# [0.9.0](https://github.com/SirEriTheRed/vite-plus-bastion/compare/v0.8.0...v0.9.0) (2026-12-25)

### Features

- **contracts:** shared zod contracts package for api and web ([e7a2623](https://github.com/SirEriTheRed/vite-plus-bastion/commit/e7a2623c1533eafe2cab0afbea40af6806fe682a))

# [0.8.0](https://github.com/SirEriTheRed/vite-plus-bastion/compare/v0.7.0...v0.8.0) (2026-12-25)

### Bug Fixes

- **api:** listen on all interfaces so the edge proxy can reach the container ([dfa70b3](https://github.com/SirEriTheRed/vite-plus-bastion/commit/dfa70b349a898b2d608865adaf17c0b29cc5dbb0))
- **ci:** merge main into reused release branch before publishing ([7d8e15b](https://github.com/SirEriTheRed/vite-plus-bastion/commit/7d8e15bbebd12f37f574a9976fc150f37a48f52f))
- **docs:** point typedoc at apps/api tsconfig for skipLibCheck ([c237a55](https://github.com/SirEriTheRed/vite-plus-bastion/commit/c237a556a6618c58ea32fbfdc177192d8b0a77c3))
- **infra:** mount db volume at parent directory for postgres 18 ([ad655b6](https://github.com/SirEriTheRed/vite-plus-bastion/commit/ad655b6e3f5a1c283ff0f7c1a87b9c1b25340c27))
- **proxy:** rewrite api path after handle_path strips the prefix ([a6f503f](https://github.com/SirEriTheRed/vite-plus-bastion/commit/a6f503fda19e63eba1819d89a3bc15527a71873b))

### Features

- **api:** add api dockerfile and allow running without .env ([ce488c2](https://github.com/SirEriTheRed/vite-plus-bastion/commit/ce488c2c76791ec92d24890a0530df46df576002))
- **api:** add getSession helper and the protected /api/me route ([a06ad8b](https://github.com/SirEriTheRed/vite-plus-bastion/commit/a06ad8bb29ec0cafadc4e5d0c81fe1806b7d79b9))
- **api:** mount better-auth and add the auth schema migration ([c216c6c](https://github.com/SirEriTheRed/vite-plus-bastion/commit/c216c6c470e34fe85c5cf57e435ca4cdc3734131))
- **infra:** add api service to stack compose file ([7f5da9e](https://github.com/SirEriTheRed/vite-plus-bastion/commit/7f5da9e7ca72762741c9e210dddf4a9554c6f252))
- **proxy:** route api traffic through the edge proxy ([5f5ce9d](https://github.com/SirEriTheRed/vite-plus-bastion/commit/5f5ce9d3fa1a6baa9d21e39ece11339be76781bc))

# [0.7.0](https://github.com/SirEriTheRed/vite-plus-bastion/compare/v0.6.1...v0.7.0) (2026-12-24)

### Features

- **api:** add fastify server, postgres and migration runner ([e871724](https://github.com/SirEriTheRed/vite-plus-bastion/commit/e871724c7b9281122ad2018392e503f0617d6c18))

## [0.6.1](https://github.com/SirEriTheRed/vite-plus-bastion/compare/v0.6.0...v0.6.1) (2026-12-07)

### Bug Fixes

- minor ui fixes ([13edc8b](https://github.com/SirEriTheRed/vite-plus-bastion/commit/13edc8b2bc95f536ab5b6b9718bfab44fd9b1e01))
- **navbar:** open the dropdown only for :focus-visible focus ([b969aa9](https://github.com/SirEriTheRed/vite-plus-bastion/commit/b969aa9ad8ac8b363ce345dbbf6cf0ccb38a65d0))
- **navbar:** open the dropdown only outside pointer gestures ([42417c1](https://github.com/SirEriTheRed/vite-plus-bastion/commit/42417c12fc748927100944f6b05877f57b4269b0))

# [0.6.0](https://github.com/SirEriTheRed/vite-plus-bastion/compare/v0.5.0...v0.6.0) (2026-12-07)

### Bug Fixes

- **cspell:** ignore the placeholders data files ([49ee619](https://github.com/SirEriTheRed/vite-plus-bastion/commit/49ee619ef313b16cf954dd14487306ac4f65952c))
- fetch placeholder json under the base path ([4cd0a1c](https://github.com/SirEriTheRed/vite-plus-bastion/commit/4cd0a1c85ad31c74684f7d8091329b3b3c010a71))
- removed unused type ([6e571f9](https://github.com/SirEriTheRed/vite-plus-bastion/commit/6e571f973abe32072fca777d1e56fecf30ac5a7d))
- show task due date as iso string ([9f04e07](https://github.com/SirEriTheRed/vite-plus-bastion/commit/9f04e0786eb0e9b61a92d83cb00fec1a384c69e3))

### Features

- add drag and drop to task cards ([272e63c](https://github.com/SirEriTheRed/vite-plus-bastion/commit/272e63c17c9a58605a3b9d36bde40922c2b7bb2c))
- add kanban page listing columns ([1a364db](https://github.com/SirEriTheRed/vite-plus-bastion/commit/1a364db8cff35d058700e53d99bb794471f24cb6))
- add project type with ordered columns ([a6ad2dc](https://github.com/SirEriTheRed/vite-plus-bastion/commit/a6ad2dc2a32f4374dd2fc22b97da853133aebd4d))
- add subtask progress component ([fc5f825](https://github.com/SirEriTheRed/vite-plus-bastion/commit/fc5f82510b90f9410025f229b331abc4821cffb1))
- add tag and priority components ([f3cb352](https://github.com/SirEriTheRed/vite-plus-bastion/commit/f3cb352fea7420771ed00fee7688df1a5d5b4987))
- add task column component ([c8ff1fd](https://github.com/SirEriTheRed/vite-plus-bastion/commit/c8ff1fd75fa6c67b4ee8572d3c9f8649749aaa94))
- add user avatar list in shared ([01eae89](https://github.com/SirEriTheRed/vite-plus-bastion/commit/01eae89b7c343d9665d4945ad0ad55e34a8dec4d))
- added tasks and columns drag and dropping ([f7e6295](https://github.com/SirEriTheRed/vite-plus-bastion/commit/f7e6295c47acfc4aad1a69fc6304d0d6293df77c))
- load kanban page on a default project ([a70a603](https://github.com/SirEriTheRed/vite-plus-bastion/commit/a70a603522f3840c9024e77f6207fc5a4d8aea00))
- register tasks routes in the router ([ac6a1f7](https://github.com/SirEriTheRed/vite-plus-bastion/commit/ac6a1f790ac71295c5bccb6cad8e391af8e0f997))
- removed the posts placeholder module ([f4c8bdb](https://github.com/SirEriTheRed/vite-plus-bastion/commit/f4c8bdb68819b5e374fac81b417d9b153f8c6753))

# [0.5.0](https://github.com/SirEriTheRed/vite-plus-bastion/compare/v0.4.0...v0.5.0) (2026-12-06)

### Features

- **infra:** share one edge proxy across projects ([8371e81](https://github.com/SirEriTheRed/vite-plus-bastion/commit/8371e816e60c6d73d5140655d94a51c2c8852fcd))
- serve web app under /vite-plus-bastion/ base path ([e0a156c](https://github.com/SirEriTheRed/vite-plus-bastion/commit/e0a156c84769108efc744dcfdc0e80f59f04e3ba))

# [0.4.0](https://github.com/SirEriTheRed/vite-plus-bastion/compare/v0.3.0...v0.4.0) (2026-12-04)

### Features

- **navbar:** implemented tab navigation trough the navbar sub menus ([d8d596a](https://github.com/SirEriTheRed/vite-plus-bastion/commit/d8d596a0e204703303c965a9e0f0d3f0d19c5789))

# [0.3.0](https://github.com/SirEriTheRed/vite-plus-bastion/compare/v0.2.0...v0.3.0) (2026-12-04)

### Features

- **web:** add useBanner composable and banner notification component ([46523bb](https://github.com/SirEriTheRed/vite-plus-bastion/commit/46523bb9c57a803f2bc3cf15a3be93c4a89f3dca))

# [0.2.0](https://github.com/SirEriTheRed/vite-plus-bastion/compare/v0.1.0...v0.2.0) (2026-12-03)

### Bug Fixes

- **web:** consolidate PWA assets under public/pwa ([adfc49c](https://github.com/SirEriTheRed/vite-plus-bastion/commit/adfc49c30d21eddc08a2b2985540a23260576881))

### Features

- **web:** add dark mode toggle and theme ([9fa6f6d](https://github.com/SirEriTheRed/vite-plus-bastion/commit/9fa6f6d252857dfb4430ae8ff4f7e255cef2239a))
- **web:** add navbar with mega menus and scroll behavior ([991cce6](https://github.com/SirEriTheRed/vite-plus-bastion/commit/991cce62f3428b94292e986cf47256328fd101ec))

# [0.1.0](https://github.com/SirEriTheRed/vite-plus-bastion/compare/v0.0.1...v0.1.0) (2026-11-27)

### Bug Fixes

- align web build with vite-plus and clean unused exports ([fb76074](https://github.com/SirEriTheRed/vite-plus-bastion/commit/fb76074ed029a44013c0c194c43d98c6315b738e))

- **imports:** removed unused imports and regenerated the dependency graph ([cf3ab22](https://github.com/SirEriTheRed/vite-plus-bastion/commit/cf3ab22a6e6d6ad606fbded6fe6c699237e35730))
- **package:** put the pwa:assets script before the tests scripts ([07d2268](https://github.com/SirEriTheRed/vite-plus-bastion/commit/07d22686a215b2635513df8d75731ce7f26d5dcd))
- resolve cspell unknown words ([882f486](https://github.com/SirEriTheRed/vite-plus-bastion/commit/882f486cd173e50613293d9372b8accace95636b))
- translate remaining French comments to English ([e733cbe](https://github.com/SirEriTheRed/vite-plus-bastion/commit/e733cbe9f3be7dab0b5d0a35637d7e81e4bc849f))
- **web:** remove PWA manifest warnings (icon + screenshots) ([8e42e77](https://github.com/SirEriTheRed/vite-plus-bastion/commit/8e42e771240782fb761e0dc5db0134f1dfedfa89))

### Features

- **web:** add PWA assets and improve manifest config ([91eafc1](https://github.com/SirEriTheRed/vite-plus-bastion/commit/91eafc1244c568410843d6e51a8c747f75042b25))

## [0.0.2](https://github.com/SirEriTheRed/vite-plus-bastion/compare/v0.0.1...v0.0.2) (2026-11-27)

### Bug Fixes

- resolve cspell unknown words ([882f486](https://github.com/SirEriTheRed/vite-plus-bastion/commit/882f486cd173e50613293d9372b8accace95636b))
- translate remaining French comments to English ([e733cbe](https://github.com/SirEriTheRed/vite-plus-bastion/commit/e733cbe9f3be7dab0b5d0a35637d7e81e4bc849f))

## [1.1.3](https://github.com/SirEriTheRed/ts-bastion/compare/v1.1.2...v1.1.3) (2026-10-07)

### Bug Fixes

- **release.yml:** make release-branch publish idempotent ([ec17dbe](https://github.com/SirEriTheRed/ts-bastion/commit/ec17dbe8a2552576057f26f1dee28f17502aa40d))

## [1.1.2](https://github.com/SirEriTheRed/ts-bastion/compare/v1.1.1...v1.1.2) (2026-10-07)

### Bug Fixes

- **quality.yml:** stop SPDX dependency submission breaking Dependabot ([a3b2080](https://github.com/SirEriTheRed/ts-bastion/commit/a3b2080fb2f8290cdef3b7efba8fcb22d4bee41c))

## [1.1.1](https://github.com/SirEriTheRed/ts-bastion/compare/v1.1.0...v1.1.1) (2026-10-06)

### Bug Fixes

- **quality.yml:** added continue-on-error to still create the SARIF if vulnerabilities are spotted ([17505cf](https://github.com/SirEriTheRed/ts-bastion/commit/17505cf5ca73a8dca2cd4ec4e986e083affa3771))
- **quality.yml:** fixed options flags ([501f54e](https://github.com/SirEriTheRed/ts-bastion/commit/501f54e6e38a3840cc3dbe86d883f21fca456d7a))
- **quality.yml:** fixed te osv audit step to omit dev dependencies ([06a9415](https://github.com/SirEriTheRed/ts-bastion/commit/06a9415902b3bcd9729789d6ef6fa7edae115be2))
- **quality.yml:** fixed the npm audit step to omit dev dependencies ([a16adb8](https://github.com/SirEriTheRed/ts-bastion/commit/a16adb836c77fc264b90c9079e541aef9cd137eb))
- **quality.yml:** removed omit dev from osv ([1331b7b](https://github.com/SirEriTheRed/ts-bastion/commit/1331b7b4102491afa601e3962aadcec3c765cfc6))
- **quality.yml:** removed scan source to fix SARIF generation ([ed132b9](https://github.com/SirEriTheRed/ts-bastion/commit/ed132b91633a58f2e3a3b2010be7c9d26d660c0b))

# [1.1.0](https://github.com/SirEriTheRed/ts-bastion/compare/v1.0.3...v1.1.0) (2026-09-27)

### Bug Fixes

- **changelog:** keep title and intro at top of changelog ([74fbb29](https://github.com/SirEriTheRed/ts-bastion/commit/74fbb298918b6d7b974992ae65b34082a727bccc))

### Features

- **release:** publish github releases via semantic-release ([427b83b](https://github.com/SirEriTheRed/ts-bastion/commit/427b83bee11949147bd366c0c75796969cf06f33))

## [1.0.3](https://github.com/SirEriTheRed/ts-bastion/compare/v1.0.2...v1.0.3) (2026-09-26)

### Bug Fixes

- align all CodeQL actions to v4.38.1 ([1c175d6](https://github.com/SirEriTheRed/ts-bastion/commit/1c175d6c11265a22b89f8ea98015bf094c2d923b))

## [1.0.2](https://github.com/SirEriTheRed/ts-bastion/compare/v1.0.1...v1.0.2) (2026-09-26)

### Bug Fixes

- **ci:** align github/codeql-action steps on v4.38.1 ([d60b629](https://github.com/SirEriTheRed/ts-bastion/commit/d60b6292df0fe487f5dd3efd24a0c8feaeecc2d1))

## [1.0.1](https://github.com/SirEriTheRed/ts-bastion/compare/v1.0.0...v1.0.1) (2026-09-26)

### Bug Fixes

- **ci:** dispatch codeql for release branches ([3b22d5e](https://github.com/SirEriTheRed/ts-bastion/commit/3b22d5ea3908874aa043dc24cdcf819fe57f42c1))

## [1.0.0](https://github.com/SirEriTheRed/ts-bastion/tree/v1.0.0) (2026-09-26)

### Bug Fixes

- add missing license header to reuse backfill script ([f85cff0](https://github.com/SirEriTheRed/ts-bastion/commit/f85cff0c09d853de9227e1e16f46e30e927a00f3))
- **ci:** correct pinned hash for editorconfig-checker action ([f486a90](https://github.com/SirEriTheRed/ts-bastion/commit/f486a90a5bf8a3f780deb43237a9d76d32c66dbe))
- **ci:** correct pinned hash for spdx-dependency-submission-action ([7eef223](https://github.com/SirEriTheRed/ts-bastion/commit/7eef2237f2657c320f8864d304dfa11dd057f867))
- **ci:** export GITHUB_REF in shell to reach semantic-release ([de3bf68](https://github.com/SirEriTheRed/ts-bastion/commit/de3bf68593aa16cee70ca4d6f174a695c42dec1b))
- **ci:** make semantic-release actually publish releases ([c0a5364](https://github.com/SirEriTheRed/ts-bastion/commit/c0a536494ab4cce7bd8a086aed01e7265bb16ab7))
- **ci:** pin github/codeql-action to sha in codeql and scorecard workflows ([798252b](https://github.com/SirEriTheRed/ts-bastion/commit/798252b6c128dcb9b0a0ba5e095b3b61267ef21b))
- **ci:** unblock ls-lint and cspell gates ([6232774](https://github.com/SirEriTheRed/ts-bastion/commit/62327748d1f05fa588c64a0a23b9d6c6a94b2af5))
- **ci:** unignore vscode license sidecars ([f5762c2](https://github.com/SirEriTheRed/ts-bastion/commit/f5762c26a2a1cfff21f0f868d0feaad2f47a2439))

### Features

- add Scorecard workflow for supply-chain security ([fb4a53d](https://github.com/SirEriTheRed/ts-bastion/commit/fb4a53d1888df40902afd136547fc1174bdcd86c))
- added REUSE and a license header to every files ([1d93684](https://github.com/SirEriTheRed/ts-bastion/commit/1d93684aa489722cd8b2cf28c9d157bacf138110))
- added workflow_dispatch: to scorecard action to be able to run it ([c150dee](https://github.com/SirEriTheRed/ts-bastion/commit/c150deeedd9de1d129ad26889782fff758fee948))
- initial commit of the template ([f57cfe4](https://github.com/SirEriTheRed/ts-bastion/commit/f57cfe46f0909493bad847e31b4e36603dde5a0b))

### Reverts

- Revert "chore(release.yml): modified workflow to use GitHub's dedicated self-repo syntax $/ instead of ./" because $/ is not yet supported by ActionLint ([73a4a01](https://github.com/SirEriTheRed/ts-bastion/commit/73a4a01ecb571fcf8d2b5928f5d2d2cb9ead3c93))
