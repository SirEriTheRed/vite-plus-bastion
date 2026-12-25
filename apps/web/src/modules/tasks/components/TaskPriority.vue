<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
import { onMounted, ref } from 'vue';

import { fetchPriority } from '../services/priorities-api.service';
import type { Priority } from '@vite-bastion/contracts';

const props = defineProps<{ priorityId: number }>();

const priority = ref<Priority>();

onMounted(() => {
  fetchPriority(props.priorityId)
    .then((data) => {
      priority.value = data;
    })
    .catch(() => {
      // placeholder data may be missing; the priority stays hidden
    });
});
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
