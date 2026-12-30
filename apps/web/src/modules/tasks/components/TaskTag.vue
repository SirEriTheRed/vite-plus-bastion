<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
import { computed } from 'vue';

import type { Tag } from '@vite-bastion/contracts';

// resolved from the board's shared tag list, which realtime refreshes:
// a renamed or deleted tag updates every chip without a refetch
const props = defineProps<{ tagId: number; tags: Tag[] }>();

const tag = computed(() => props.tags.find((candidate) => candidate.id === props.tagId));
</script>

<template>
  <li
    v-if="tag"
    :style="{
      color: tag.color,
      borderColor: tag.color,
      backgroundColor: `color-mix(in srgb, ${tag.color} 20%, transparent)`,
    }"
    class="flex h-fit w-fit flex-row rounded-lg border-2 px-1"
  >
    {{ tag.label }}
  </li>
</template>
