<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<template>
  <div
    v-if="banner.isVisible"
    :class="typeClasses[banner.type]"
    class="flex w-full flex-row items-center justify-center p-1 text-lg font-bold"
  >
    {{ banner.message }}
    <button aria-label="Dismiss notification" class="absolute right-6" @click="hideBanner()">
      <svg xmlns="http://www.w3.org/2000/svg" width="2rem" height="2rem" viewBox="0 0 24 24">
        <path d="M0 0h24v24H0z" fill="none" />
        <path
          fill="currentColor"
          d="m12 13.4l-4.9 4.9q-.275.275-.7.275t-.7-.275t-.275-.7t.275-.7l4.9-4.9l-4.9-4.9q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l4.9 4.9l4.9-4.9q.275-.275.7-.275t.7.275t.275.7t-.275.7L13.4 12l4.9 4.9q.275.275.275.7t-.275.7t-.7.275t-.7-.275z"
        />
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import { useBanner } from './use-banner';
import type { BannerType } from './use-banner';

const { banner, hideBanner } = useBanner();

const typeClasses: Record<BannerType, string> = {
  info: 'bg-info-600 text-white',
  success: 'bg-success-600 text-white',
  warning: 'bg-warning-400 text-black',
  danger: 'bg-danger-600 text-white',
};
</script>
