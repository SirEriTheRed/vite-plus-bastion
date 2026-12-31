<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
import { computed } from 'vue';

import type { Priority } from '@vite-bastion/contracts';

const props = defineProps<{ priorityId: number; priorities: Priority[] }>();

// Resolves from the list the page already loaded: a per-card fetch made the
// chip pop in after the first render (same fix as the tag chips).
const priority = computed(() =>
  props.priorities.find((candidate) => candidate.id === props.priorityId)
);
</script>

<template>
  <div
    v-if="priority"
    :style="{
      color: priority.color,
      borderColor: priority.color,
      backgroundColor: `color-mix(in srgb, ${priority.color} 20%, transparent)`,
    }"
    class="flex h-fit w-fit flex-row rounded-lg border-2 px-1"
  >
    {{ priority.label }}
  </div>
</template>
