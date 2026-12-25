<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';

import type { User } from '@vite-bastion/contracts';
import { fetchUser } from './users-api.service';

const props = defineProps<{ userIds: number[] }>();

const previewIds = computed(() => props.userIds.slice(0, 3));
const usersById = ref<Record<number, User>>({});

onMounted(() => {
  for (const userId of previewIds.value) {
    fetchUser(userId)
      .then((user) => {
        usersById.value[userId] = user;
      })
      .catch(() => {
        // placeholder data may be missing; the avatar stays empty
      });
  }
});
</script>

<template>
  <ul class="flex flex-row -space-x-3">
    <li
      v-for="userId in previewIds"
      :key="userId"
      class="size-8 rounded-full border-2 border-subtle bg-surface p-0.5"
    >
      <img
        v-if="usersById[userId]"
        :src="usersById[userId]?.avatar"
        :alt="usersById[userId]?.name"
        class="size-6 rounded-full object-cover"
      />
    </li>
    <li
      v-if="userIds.length > 3"
      class="h-8 w-8 rounded-full border-2 border-subtle bg-bg bg-surface p-0.5"
    >
      <p class="size-6 font-bold">+{{ userIds.length - 3 }}</p>
    </li>
  </ul>
</template>
