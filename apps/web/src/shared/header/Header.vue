<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<template>
  <header
    class="sticky top-0 left-0 z-50 flex w-screen flex-col divide-y-2 divide-border border-b-2 border-border bg-surface text-text transition-[translate,opacity,background-color,border-color] duration-300 ease-in-out motion-reduce:transition-none"
    :class="[
      isHidden ? 'pointer-events-none -translate-y-full opacity-0' : 'translate-y-0 opacity-100',
      isOpen && 'max-md:h-dvh',
    ]"
  >
    <BannerNotification />
    <NavBar v-model="isOpen" :items="items">
      <slot />
    </NavBar>
  </header>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';

import BannerNotification from './banner/BannerNotification.vue';
import NavBar from './navbar/NavBar.vue';
import type { NavItem } from './navbar/nav-bar.types';

const isOpen = ref(false);
const isHidden = ref(false);

defineProps<{ items: NavItem[] }>();

let lastScrollY = 0;

const handleScroll = () => {
  const currentScrollY = window.scrollY;

  if (currentScrollY > lastScrollY && currentScrollY > 200 && !isOpen.value) {
    isHidden.value = true;
  } else {
    isHidden.value = false;
  }

  lastScrollY = currentScrollY;
};

onMounted(() => {
  lastScrollY = window.scrollY;
  window.addEventListener('scroll', handleScroll);
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
});
</script>
