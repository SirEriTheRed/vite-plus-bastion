/* eslint-disable unicorn/name-replacements, import-x/no-default-export */
// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

// vite/client does not exist in @voidzero-dev/vite-plus-core, so we declare the
// one property the router reads (base path comes from Vite's `base` option).
interface ImportMetaEnv {
  // eslint-disable-next-line @typescript-eslint/naming-convention -- Vite spells it in uppercase
  readonly BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// Reserved for bare TypeScript (ESLint type-check): vue-tsc resolves .vue files.
declare module '*.vue' {
  import type { Component } from 'vue';

  const component: Component;
  export default component;
}

// vite/client does not exist in @voidzero-dev/vite-plus-core.
declare module '*.css' {
  import type { CSSModule } from 'vitest/config';
  const cssClass: CSSModule;
  export default cssClass;
}

// vite/client does not exist in @voidzero-dev/vite-plus-core.
declare module '*.css';
