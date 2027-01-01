<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';

import type { User } from '@vite-bastion/contracts';
import UserAvatar from './UserAvatar.vue';
import { fetchUser } from './users-api.service';

const props = defineProps<{ userIds: string[] }>();

const previewIds = computed(() => props.userIds.slice(0, 3));
const usersById = ref<Record<string, User>>({});

onMounted(() => {
  for (const userId of previewIds.value) {
    fetchUser(userId)
      .then((user) => {
        usersById.value[userId] = user;
      })
      .catch(() => {
        // placeholder data may be missing; the card keeps the person icon
      });
  }
});
</script>

<template>
  <ul class="flex flex-row -space-x-2">
    <li v-for="userId in previewIds" :key="userId">
      <UserAvatar :user="usersById[userId] ?? { id: userId, name: '', avatar: '' }" />
    </li>
    <li
      v-if="userIds.length > 3"
      class="flex size-8 items-center justify-center rounded-full border-2 border-surface bg-subtle text-xs font-bold text-text"
    >
      +{{ userIds.length - 3 }}
    </li>
  </ul>
</template>
