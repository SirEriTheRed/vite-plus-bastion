<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
import type { Task } from '../types/task.types';

defineProps<{ task: Task }>();
</script>

<template>
  <article
    class="bg-subtle flex min-w-100 flex-col overflow-clip rounded-2xl border-2 border-border max-sm:min-w-[calc(100dvw-5rem)]"
  >
    <div
      class="flex flex-row items-center justify-between border-b-2 border-border px-4 py-2 text-text"
    >
      <div class="flex flex-row flex-wrap gap-2">
        <div
          class="flex h-fit w-fit flex-row rounded-lg border-2 px-1"
          style="
            color: #dc2626;
            border-color: #dc2626;
            background-color: color-mix(in srgb, #dc2626 20%, transparent);
          "
        >
          Must
        </div>
        <p class="text-lg font-semibold">{{ task.title }}</p>
      </div>
      <div class="flex flex-row items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="size-8">
          <path d="M0 0h24v24H0z" fill="none" />
          <path
            fill="currentColor"
            d="M6 14q-.825 0-1.412-.587T4 12t.588-1.412T6 10t1.413.588T8 12t-.587 1.413T6 14m6 0q-.825 0-1.412-.587T10 12t.588-1.412T12 10t1.413.588T14 12t-.587 1.413T12 14m6 0q-.825 0-1.412-.587T16 12t.588-1.412T18 10t1.413.588T20 12t-.587 1.413T18 14"
          />
        </svg>
      </div>
    </div>
    <div class="flex flex-col gap-2 px-4 py-2">
      <p class="font-light text-muted">{{ task.description }}</p>
      <ul class="flex flex-row flex-wrap gap-1">
        <li
          class="flex h-fit w-fit flex-row rounded-lg border-2 px-1"
          style="
            color: #d97706;
            border-color: #d97706;
            background-color: color-mix(in srgb, #d97706 20%, transparent);
          "
        >
          hygiéne
        </li>
        <li
          class="flex h-fit w-fit flex-row rounded-lg border-2 px-1"
          style="
            color: #059669;
            border-color: #059669;
            background-color: color-mix(in srgb, #059669 20%, transparent);
          "
        >
          maison
        </li>
        <li
          class="flex h-fit w-fit flex-row rounded-lg border-2 px-1"
          style="
            color: #dc2626;
            border-color: #dc2626;
            background-color: color-mix(in srgb, #dc2626 20%, transparent);
          "
        >
          santé
        </li>
      </ul>
      <div
        class="flex flex-row flex-wrap items-center justify-between gap-4 border-t-2 border-border pt-2 text-muted"
      >
        <div class="flex flex-row flex-wrap gap-1">
          <div class="items flex flex-row gap-1 rounded-lg border-2 border-border px-1 py-0.5">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="size-6">
              <path d="M0 0h24v24H0z" fill="none" />
              <path
                fill="currentColor"
                d="M5 22q-.825 0-1.412-.587T3 20V6q0-.825.588-1.412T5 4h1V3q0-.425.288-.712T7 2t.713.288T8 3v1h8V3q0-.425.288-.712T17 2t.713.288T18 3v1h1q.825 0 1.413.588T21 6v4.675q0 .425-.288.713t-.712.287t-.712-.288t-.288-.712V10H5v10h5.8q.425 0 .713.288T11.8 21t-.288.713T10.8 22zm9.463-.462Q13 20.075 13 18t1.463-3.537T18 13t3.538 1.463T23 18t-1.463 3.538T18 23t-3.537-1.463M18.5 17.8v-2.3q0-.2-.15-.35T18 15t-.35.15t-.15.35v2.275q0 .2.075.388t.225.337l1.525 1.525q.15.15.35.15t.35-.15t.15-.35t-.15-.35z"
              />
            </svg>
            {{ task.dueDate }}
          </div>
          <div class="items flex flex-row gap-1 rounded-lg border-2 border-border px-1 py-0.5">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="size-6">
              <path d="M0 0h24v24H0z" fill="none" />
              <path
                fill="currentColor"
                d="m6 18l-2.3 2.3q-.475.475-1.088.213T2 19.575V4q0-.825.588-1.412T4 2h16q.825 0 1.413.588T22 4v12q0 .825-.587 1.413T20 18z"
              />
            </svg>
            {{ task.messagesIds?.length }}
          </div>
        </div>
        <div class="flex flex-row items-center gap-1">
          <img
            src="https://randomuser.me/api/portraits/women/44.jpg"
            alt="Alice Martin"
            class="border-subtle size-8 rounded-full border-2 object-cover"
          />
          <img
            src="https://randomuser.me/api/portraits/men/32.jpg"
            alt="Bruno Lefebvre"
            class="border-subtle size-8 rounded-full border-2 object-cover"
          />
          <img
            src="https://randomuser.me/api/portraits/women/68.jpg"
            alt="Chloe Durand"
            class="border-subtle size-8 rounded-full border-2 object-cover"
          />
        </div>
      </div>
    </div>
  </article>
</template>
