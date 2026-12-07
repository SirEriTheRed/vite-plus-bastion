<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<template>
  <div v-if="item" class="flex w-full flex-col divide-x-2 divide-border max-md:h-full md:flex-row">
    <div
      class="flex w-full flex-col justify-center bg-accent-fill p-6 text-on-accent max-md:h-fit md:flex-1"
    >
      <div class="mb-2 flex flex-row items-center gap-2">
        <button @click="emit('close')" aria-label="Close the sections dropdown" class="md:hidden">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="3rem"
            height="3rem"
            viewBox="0 0 24 24"
            style="transform: scaleX(-1)"
          >
            <path d="M0 0h24v24H0z" fill="none" />
            <path
              fill="currentColor"
              d="M12.6 12L8.7 8.1q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l4.6 4.6q.15.15.213.325t.062.375t-.062.375t-.213.325l-4.6 4.6q-.275.275-.7.275t-.7-.275t-.275-.7t.275-.7z"
            />
          </svg>
        </button>
        <router-link class="text-3xl font-semibold" :to="item.to">
          {{ item.label }}
        </router-link>
      </div>
      <p v-if="item.description" class="mt-1 border-t-2 border-accent">
        {{ item.description }}
      </p>
    </div>
    <ul
      v-if="item.sections?.length"
      class="flex flex-row flex-wrap content-start gap-6 bg-bg p-6 max-md:h-full max-md:justify-between md:flex-3"
    >
      <li v-for="section in item.sections" :key="section.label" class="h-fit max-md:w-2/5">
        <h3 class="mb-1 border-b-2 border-border font-bold">
          {{ section.label }}
        </h3>
        <ul>
          <li v-for="link in section.items" :key="link.to">
            <router-link
              :to="link.to"
              class="transition-colors hover:text-accent"
              active-class="router-link-active text-accent!"
              >{{ link.label }}</router-link
            >
          </li>
        </ul>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import type { NavItem } from './nav-bar.types';

defineProps<{ item: NavItem | null }>();
const emit = defineEmits<{ close: [] }>();
</script>
