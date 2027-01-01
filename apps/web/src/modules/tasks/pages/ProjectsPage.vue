<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
import { onMounted, ref } from 'vue';

import UserAvatar from '../../../shared/users/UserAvatar.vue';
import type { Project } from '@vite-bastion/contracts';
import { fetchProjects } from '../services/projects-api.service';

const projects = ref<Project[]>([]);

onMounted(() => {
  fetchProjects()
    .then((list) => (projects.value = list))
    .catch(() => {
      // the page works without an api yet: the list stays empty
    });
});
</script>

<template>
  <main class="flex w-full flex-col gap-4 p-6">
    <h1 class="text-2xl font-bold">My projects</h1>
    <p v-if="projects.length === 0" class="text-muted">
      No projects yet — create one from the Projects menu.
    </p>
    <ul class="flex flex-col gap-3">
      <li
        v-for="project in projects"
        :key="project.id"
        class="flex flex-row flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-border bg-surface p-4"
      >
        <router-link
          :to="{ path: '/tasks', query: { project: project.id } }"
          class="text-lg font-semibold hover:text-accent"
        >
          {{ project.title }}
        </router-link>
        <div class="flex flex-row items-center gap-2">
          <UserAvatar v-for="member in project.members" :key="member.id" :user="member" />
          <span v-if="project.members.length === 0" class="text-sm text-muted">No members yet</span>
        </div>
      </li>
    </ul>
  </main>
</template>
