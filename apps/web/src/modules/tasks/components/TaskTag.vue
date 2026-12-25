<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
import { onMounted, ref } from 'vue';

import { fetchTag } from '../services/tags-api.service';
import type { Tag } from '@vite-bastion/contracts';

const props = defineProps<{ tagId: number }>();

const tag = ref<Tag>();

onMounted(() => {
  fetchTag(props.tagId)
    .then((data) => {
      tag.value = data;
    })
    .catch(() => {
      // placeholder data may be missing; the tag stays hidden
    });
});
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
