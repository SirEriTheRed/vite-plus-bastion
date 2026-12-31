<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  DrawerContent,
  DrawerDescription,
  DrawerHandle,
  DrawerOverlay,
  DrawerPortal,
  DrawerRoot,
  DrawerTitle,
  DrawerViewport,
  DrawerVirtualKeyboardProvider,
  FieldError,
  FieldLabel,
  FieldRoot,
  FormRoot,
} from 'reka-ui';

import type { Project } from '@vite-bastion/contracts';
import { addProjectMember, createProject, fetchProjects } from '../services/projects-api.service';

const route = useRoute();
const router = useRouter();

const isOpen = ref(false);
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

function goToProjects(): void {
  isOpen.value = false;
  router.push('/projects');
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
    memberEmail.value = '';
    isOpen.value = false;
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

  <DrawerRoot v-model:open="isOpen" :snap-points="[0.6, 0.95]">
    <DrawerVirtualKeyboardProvider>
      <DrawerPortal>
        <DrawerOverlay class="fixed inset-0 z-100 bg-black/60" />
        <DrawerViewport>
          <DrawerContent
            class="drawer-sheet fixed z-100 flex max-h-[95dvh] flex-col gap-4 border-2 border-border bg-surface focus:outline-none max-md:inset-x-0 max-md:bottom-0 max-md:w-full max-md:rounded-t-2xl max-md:rounded-b-none max-md:border-b-0 max-md:p-6 max-md:pb-[calc(1.5rem+env(safe-area-inset-bottom,0px)+var(--drawer-keyboard-inset,0px))] md:top-1/2 md:left-1/2 md:w-160 md:max-w-[calc(100dvw-2rem)] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-2xl md:p-6"
          >
            <DrawerHandle
              class="mx-auto mb-1 h-1.5 w-10 rounded-full bg-border max-md:block md:hidden"
            />
            <DrawerTitle class="text-xl font-bold">Projects</DrawerTitle>
            <DrawerDescription class="text-muted">
              Switch board, add a member or create a new project.
            </DrawerDescription>

            <div class="flex flex-col gap-1">
              <p class="text-sm font-semibold text-muted">Boards</p>
              <button
                v-for="project in projects"
                :key="project.id"
                type="button"
                class="flex flex-row items-center justify-between gap-2 rounded-md p-2 text-left hover:bg-bg"
                :class="project.id === activeProjectId ? 'text-accent' : 'text-text'"
                @click="selectProject(project)"
              >
                <span class="truncate">{{ project.title }}</span>
                <span class="shrink-0 text-sm text-muted">{{ project.members.length }}</span>
              </button>
              <p v-if="projects.length === 0" class="p-2 text-sm text-muted">No projects yet.</p>
            </div>

            <FormRoot class="flex flex-col gap-4" @submit.prevent="handleAddMember">
              <FieldRoot name="email" required>
                <FieldLabel class="flex flex-col gap-1 text-lg font-semibold">
                  Add a member to {{ activeProject?.title ?? 'a board' }}
                </FieldLabel>
                <input
                  v-model="memberEmail"
                  name="email"
                  type="email"
                  placeholder="email@example.com"
                  class="w-full rounded-lg border-2 border-border bg-bg p-2 text-text placeholder:text-muted data-[invalid]:border-danger"
                />
                <FieldError match="valueMissing" class="text-sm text-danger">
                  An email is required
                </FieldError>
              </FieldRoot>
              <p v-if="memberMessage" class="text-sm text-danger">{{ memberMessage }}</p>
              <button
                type="submit"
                :disabled="memberEmail.trim().length === 0"
                class="rounded-lg border-2 border-accent bg-accent-fill p-3 text-lg font-bold text-on-accent disabled:opacity-50"
              >
                Add
              </button>
            </FormRoot>

            <FormRoot class="flex flex-col gap-4" @submit.prevent="handleCreateProject">
              <FieldRoot name="title" required>
                <FieldLabel class="flex flex-col gap-1 text-lg font-semibold">
                  New board
                </FieldLabel>
                <input
                  v-model="newTitle"
                  name="title"
                  type="text"
                  placeholder="Project name"
                  class="w-full rounded-lg border-2 border-border bg-bg p-2 text-text placeholder:text-muted data-[invalid]:border-danger"
                />
                <FieldError match="valueMissing" class="text-sm text-danger">
                  A name is required
                </FieldError>
              </FieldRoot>
              <p v-if="createMessage" class="text-sm text-danger">{{ createMessage }}</p>
              <button
                type="submit"
                :disabled="newTitle.trim().length === 0"
                class="rounded-lg border-2 border-accent bg-accent-fill p-3 text-lg font-bold text-on-accent disabled:opacity-50"
              >
                Create
              </button>
            </FormRoot>

            <button
              type="button"
              class="rounded-lg border-2 border-border p-3 font-bold text-text hover:bg-bg"
              @click="goToProjects"
            >
              My projects
            </button>
          </DrawerContent>
        </DrawerViewport>
      </DrawerPortal>
    </DrawerVirtualKeyboardProvider>
  </DrawerRoot>
</template>

<style>
@media (width < 48rem) {
  .drawer-sheet {
    transform: translateY(var(--drawer-swipe-movement-y, 0px));
    transition: transform 450ms cubic-bezier(0.32, 0.72, 0, 1);
  }

  .drawer-sheet[data-state='open'] {
    animation: drawer-slide-in 450ms cubic-bezier(0.32, 0.72, 0, 1);
  }

  .drawer-sheet[data-state='closed'] {
    animation: drawer-slide-out 450ms cubic-bezier(0.32, 0.72, 0, 1);
  }

  .drawer-sheet[data-swiping] {
    transition-duration: 0ms;
  }
}

@media (width >= 48rem) {
  .drawer-sheet[data-state='open'] {
    animation: drawer-modal-in 200ms ease-out;
  }

  .drawer-sheet[data-state='closed'] {
    animation: drawer-modal-out 150ms ease-in;
  }
}

@keyframes drawer-slide-in {
  from {
    translate: 0 100%;
  }
}

@keyframes drawer-slide-out {
  to {
    translate: 0 100%;
  }
}

@keyframes drawer-modal-in {
  from {
    opacity: 0;
    scale: 0.96;
  }
}

@keyframes drawer-modal-out {
  to {
    opacity: 0;
    scale: 0.96;
  }
}
</style>
