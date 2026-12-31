<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
import { onClickOutside } from '@vueuse/core';
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import type { Project } from '@vite-bastion/contracts';
import { addProjectMember, createProject, fetchProjects } from '../services/projects-api.service';

const route = useRoute();
const router = useRouter();

const isOpen = ref(false);
const panel = ref<HTMLElement>();
const projects = ref<Project[]>([]);

const memberEmail = ref('');
const memberMessage = ref('');
const newTitle = ref('');
const createMessage = ref('');

// Same rule as the board page: the active project comes from ?project=.
const activeProjectId = computed(() => {
  const query = Number(route.query['project']);
  return Number.isInteger(query) && query > 0 ? query : 1;
});

const activeProject = computed(() =>
  projects.value.find((project) => project.id === activeProjectId.value)
);

onClickOutside(panel, () => {
  isOpen.value = false;
});

onMounted(() => {
  fetchProjects()
    .then((list) => (projects.value = list))
    .catch(() => {
      // the picker works without an api yet: the list stays empty
    });
});

function selectProject(project: Project): void {
  isOpen.value = false;
  if (project.id === activeProjectId.value) {
    return;
  }
  router.push({ path: '/tasks', query: { project: project.id } });
}

async function handleAddMember(): Promise<void> {
  memberMessage.value = '';
  const project = activeProject.value;
  if (!project) {
    memberMessage.value = 'Open a board first.';
    return;
  }
  try {
    project.members = await addProjectMember(project.id, memberEmail.value.trim());
    memberMessage.value = 'Member added.';
    memberEmail.value = '';
  } catch {
    memberMessage.value = 'Could not add that user.';
  }
}

async function handleCreateProject(): Promise<void> {
  createMessage.value = '';
  try {
    const project = await createProject(newTitle.value.trim());
    projects.value = [...projects.value, project];
    newTitle.value = '';
    isOpen.value = false;
    router.push({ path: '/tasks', query: { project: project.id } });
  } catch {
    createMessage.value = 'Could not create the project.';
  }
}
</script>

<template>
  <div ref="panel" class="relative">
    <button
      type="button"
      class="flex h-12 flex-row items-center gap-2 rounded-full border border-border bg-bg px-4 text-lg font-semibold text-text"
      aria-haspopup="dialog"
      :aria-expanded="isOpen"
      @click="isOpen = !isOpen"
    >
      <span class="max-w-40 truncate">{{ activeProject?.title ?? 'Projects' }}</span>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="1.25rem"
        height="1.25rem"
        viewBox="0 0 24 24"
        class="transition-transform motion-reduce:transition-none"
        :class="isOpen && 'rotate-180'"
        aria-hidden="true"
      >
        <path fill="currentColor" d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z" />
      </svg>
    </button>
    <div
      v-if="isOpen"
      id="project-menu"
      role="dialog"
      aria-label="Project menu"
      class="absolute right-0 z-50 mt-2 flex w-80 flex-col gap-3 rounded-2xl border-2 border-border bg-surface p-4 shadow-xl"
      @keydown.esc="isOpen = false"
    >
      <p class="text-sm font-semibold text-muted">Boards</p>
      <ul class="flex max-h-44 flex-col gap-1 overflow-y-auto">
        <li v-for="project in projects" :key="project.id">
          <button
            type="button"
            class="flex w-full flex-row items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-bg"
            :class="project.id === activeProjectId ? 'text-accent' : 'text-text'"
            @click="selectProject(project)"
          >
            <span class="truncate">{{ project.title }}</span>
            <span class="shrink-0 text-sm text-muted">
              {{ project.members.length }} member{{ project.members.length === 1 ? '' : 's' }}
            </span>
          </button>
        </li>
        <li v-if="projects.length === 0" class="px-2 py-1.5 text-sm text-muted">
          No projects yet.
        </li>
      </ul>
      <router-link
        to="/projects"
        class="text-sm text-accent hover:underline"
        @click="isOpen = false"
      >
        All my projects
      </router-link>
      <div class="flex flex-col gap-1">
        <p class="text-sm font-semibold text-muted">
          Add a member to {{ activeProject?.title ?? 'a board' }}
        </p>
        <form class="flex flex-row gap-2" @submit.prevent="handleAddMember">
          <input
            v-model="memberEmail"
            type="email"
            required
            placeholder="email@example.com"
            class="min-w-0 flex-1 rounded-lg border-2 border-border bg-bg px-2 py-1.5 text-text"
          />
          <button
            type="submit"
            class="rounded-lg border-2 border-accent bg-accent-fill px-3 py-1.5 font-semibold text-on-accent disabled:opacity-50"
            :disabled="memberEmail.trim().length === 0"
          >
            Add
          </button>
        </form>
        <p v-if="memberMessage" class="text-sm text-muted">{{ memberMessage }}</p>
      </div>
      <div class="flex flex-col gap-1">
        <p class="text-sm font-semibold text-muted">New board</p>
        <form class="flex flex-row gap-2" @submit.prevent="handleCreateProject">
          <input
            v-model="newTitle"
            required
            placeholder="Project name"
            class="min-w-0 flex-1 rounded-lg border-2 border-border bg-bg px-2 py-1.5 text-text"
          />
          <button
            type="submit"
            class="rounded-lg border-2 border-border bg-bg px-3 py-1.5 font-semibold text-text disabled:opacity-50"
            :disabled="newTitle.trim().length === 0"
          >
            Create
          </button>
        </form>
        <p v-if="createMessage" class="text-sm text-muted">{{ createMessage }}</p>
      </div>
    </div>
  </div>
</template>
