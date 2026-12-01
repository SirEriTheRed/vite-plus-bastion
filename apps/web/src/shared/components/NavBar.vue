<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors

SPDX-License-Identifier: MIT
-->
<template>
  <header
    @mouseleave="openNavItem = null"
    class="sticky top-0 left-0 z-50 flex w-screen flex-col divide-y-2 divide-border border-b-2 border-border bg-surface text-text transition-[translate,opacity,background-color,border-color] duration-300 ease-in-out motion-reduce:transition-none"
    :class="[
      isHidden ? 'pointer-events-none -translate-y-full opacity-0' : 'translate-y-0 opacity-100',
      isOpen && 'max-md:h-dvh',
    ]"
  >
    <div
      class="flex w-full flex-row items-center justify-center bg-accent-fill p-1 text-lg font-bold text-on-accent"
    >
      this website is currently WIP!<svg
        class="absolute right-6"
        xmlns="http://www.w3.org/2000/svg"
        width="2rem"
        height="2rem"
        viewBox="0 0 24 24"
      >
        <path d="M0 0h24v24H0z" fill="none" />
        <path
          fill="currentColor"
          d="m12 13.4l-4.9 4.9q-.275.275-.7.275t-.7-.275t-.275-.7t.275-.7l4.9-4.9l-4.9-4.9q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l4.9 4.9l4.9-4.9q.275-.275.7-.275t.7.275t.275.7t-.275.7L13.4 12l4.9 4.9q.275.275.275.7t-.275.7t-.7.275t-.7-.275z"
        />
      </svg>
    </div>
    <nav
      class="flex w-full flex-col flex-nowrap md:flex-row md:items-center"
      :class="{
        'max-md:flex-1 md:h-auto': isOpen,
      }"
    >
      <div class="flex w-full flex-row justify-between p-6 md:w-fit">
        <router-link to="/">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="48"
            height="8"
            viewBox="0 0 48 8"
            class="h-8 w-auto"
            role="img"
            aria-label="vite plus bastion's logo"
          >
            <path
              d="M0.854 0.5C-0.281 2.47 -0.288 5.523 0.854 7.5H1.621C0.479 5.522 0.486 2.469 1.621 0.5H0.854ZM8.646 4H9.413C9.413 2.742 9.127 1.486 8.559 0.5H7.792C8.36 1.486 8.645 2.742 8.646 4ZM10 5.717H9.23C9.287 5.458 9.331 5.195 9.361 4.93H8.594C8.563 5.195 8.52 5.458 8.463 5.717H7.692C7.623 6.036 7.532 6.347 7.42 6.648H8.19C8.08 6.946 7.946 7.232 7.792 7.5H8.559C8.713 7.232 8.847 6.946 8.957 6.648H9.727C9.839 6.35 9.93 6.038 10 5.717ZM5.155 7.338C5.137 7.366 5.112 7.386 5.084 7.396C5.056 7.406 5.027 7.405 4.999 7.394C4.972 7.382 4.948 7.361 4.931 7.332C4.914 7.303 4.905 7.269 4.905 7.234V5.693C4.905 5.603 4.876 5.517 4.823 5.453C4.771 5.39 4.7 5.354 4.626 5.354H3.222C3.196 5.354 3.171 5.346 3.149 5.329C3.127 5.313 3.109 5.29 3.098 5.262C3.086 5.235 3.081 5.204 3.083 5.173C3.085 5.142 3.093 5.112 3.108 5.087L4.032 3.521C4.061 3.47 4.079 3.41 4.083 3.348C4.087 3.286 4.076 3.224 4.053 3.168C4.029 3.113 3.994 3.067 3.95 3.034C3.906 3.002 3.855 2.985 3.804 2.985H2.105C2.079 2.985 2.054 2.976 2.032 2.96C2.011 2.944 1.993 2.921 1.981 2.893C1.969 2.866 1.964 2.835 1.966 2.804C1.968 2.773 1.977 2.743 1.992 2.718L3.188 0.687C3.201 0.665 3.218 0.647 3.238 0.635C3.258 0.623 3.28 0.616 3.302 0.616H6.868C6.981 0.616 7.047 0.772 6.981 0.884L6.058 2.45C5.926 2.674 6.058 2.986 6.286 2.986H7.689C7.806 2.986 7.871 3.148 7.799 3.259L5.155 7.338Z"
              fill="currentColor"
            />
            <path
              d="M12 5V7L14 8L16 7V6L15 5M12 5V3H14H16V4L15 5M12 5H14H15M16 0V1H14M12 0V1H14M14 1V0M22 5V3H18V5M22 5V8M22 5H18M18 8V5M28 5V3H24V3.5L28 6.5V7L26 8L24 7V5M29.5 3H32M32 3H34.5M32 3V8M36 2.5V3.5M36 8V4M42 3H38V7L40 8L42 7V3ZM48 2.5V7H47.5L44.5 3H44V7.5"
              fill="none"
              stroke="currentColor"
            />
          </svg>
        </router-link>
        <button
          @click="toggleMenu()"
          class="text-text transition-colors md:hidden"
          aria-label="Toggle menu"
        >
          <Transition mode="out-in" v-bind="iconTransition">
            <svg
              v-if="!isOpen"
              xmlns="http://www.w3.org/2000/svg"
              width="3rem"
              height="3rem"
              viewBox="0 0 24 24"
            >
              <path d="M0 0h24v24H0z" fill="none" />
              <path
                fill="currentColor"
                d="M4 18q-.425 0-.712-.288T3 17t.288-.712T4 16h16q.425 0 .713.288T21 17t-.288.713T20 18zm0-5q-.425 0-.712-.288T3 12t.288-.712T4 11h16q.425 0 .713.288T21 12t-.288.713T20 13zm0-5q-.425 0-.712-.288T3 7t.288-.712T4 6h16q.425 0 .713.288T21 7t-.288.713T20 8z"
              />
            </svg>
            <svg
              v-else
              xmlns="http://www.w3.org/2000/svg"
              width="3rem"
              height="3rem"
              viewBox="0 0 24 24"
            >
              <path d="M0 0h24v24H0z" fill="none" />
              <path
                fill="currentColor"
                d="m12 13.4l-4.9 4.9q-.275.275-.7.275t-.7-.275t-.275-.7t.275-.7l4.9-4.9l-4.9-4.9q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l4.9 4.9l4.9-4.9q.275-.275.7-.275t.7.275t.275.7t-.275.7L13.4 12l4.9 4.9q.275.275.275.7t-.275.7t-.7.275t-.7-.275z"
              />
            </svg>
          </Transition>
        </button>
      </div>
      <div
        class="flex h-full w-full flex-row overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out motion-reduce:transition-none md:flex-col md:overflow-visible"
        :class="
          isOpen ? 'max-h-full opacity-100' : 'max-h-0 opacity-0 md:max-h-none md:opacity-100'
        "
      >
        <div
          class="w-full items-center justify-between gap-3 bg-surface md:flex md:h-auto md:flex-row md:justify-end md:gap-6 md:bg-transparent md:pr-6"
          :class="[
            isOpen && 'flex flex-1 flex-col py-2 max-md:overflow-y-auto',
            { 'w-0': openNavItem },
          ]"
        >
          <ul class="flex w-full flex-col md:flex-row md:gap-6">
            <li
              v-for="(item, index) in props.items"
              :key="item.to"
              @mouseenter="openNavItem = item"
              @focusin="openNavItem = item"
              class="flex flex-col border-b-2 border-border has-[a.router-link-active]:after:text-accent! motion-reduce:transition-none max-md:w-full max-md:flex-col max-md:transition-[opacity,translate] max-md:duration-300 max-md:ease-out md:border-none"
              :class="
                isOpen
                  ? 'max-md:translate-y-0 max-md:opacity-100'
                  : 'max-md:-translate-y-2 max-md:opacity-0'
              "
              :style="{ transitionDelay: isOpen ? `${index * 50}ms` : '0ms' }"
            >
              <router-link
                :to="item.to"
                class="relative flex flex-row items-center justify-between text-lg font-semibold transition-colors hover:text-accent motion-reduce:after:transition-none max-md:pl-6 md:after:absolute md:after:right-0 md:after:-bottom-1 md:after:left-0 md:after:h-0.5 md:after:origin-left md:after:scale-x-0 md:after:bg-accent md:after:transition-transform md:after:duration-300 md:hover:after:scale-x-100 md:focus-visible:after:scale-x-100"
                active-class="router-link-active text-accent!"
                @click="
                  isOpen = false;
                  openNavItem = null;
                "
              >
                {{ item.label }}
                <button
                  v-if="item.sections || item.description"
                  aria-label="Toggle the sections dropdown"
                  @click.stop.prevent="openNavItem = item"
                  class="md:hidden"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="3rem"
                    height="3rem"
                    viewBox="0 0 24 24"
                  >
                    <path d="M0 0h24v24H0z" fill="none" />
                    <path
                      fill="currentColor"
                      d="M12.6 12L8.7 8.1q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l4.6 4.6q.15.15.213.325t.062.375t-.062.375t-.213.325l-4.6 4.6q-.275.275-.7.275t-.7-.275t-.275-.7t.275-.7z"
                    />
                  </svg>
                </button>
                <svg
                  class="md:hidden"
                  v-else
                  xmlns="http://www.w3.org/2000/svg"
                  width="3rem"
                  height="3rem"
                  viewBox="0 0 24 24"
                >
                  <path d="M0 0h24v24H0z" fill="none" />
                  <path
                    fill="currentColor"
                    d="M12.6 12L8.7 8.1q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l4.6 4.6q.15.15.213.325t.062.375t-.062.375t-.213.325l-4.6 4.6q-.275.275-.7.275t-.7-.275t-.275-.7t.275-.7z"
                  />
                </svg>
              </router-link>
            </li>
          </ul>
          <div class="flex flex-row gap-6 max-md:w-full max-md:px-6">
            <button
              @click="toggleDark()"
              class="flex h-12 flex-row items-center justify-center rounded-full border border-border bg-bg p-1 text-text transition-colors"
              aria-label="Toggle dark mode"
            >
              <svg
                class="p-0.5 transition-[background-color,color] duration-200 motion-reduce:transition-none"
                :class="{ 'rounded-full bg-text text-bg': !isDark }"
                xmlns="http://www.w3.org/2000/svg"
                width="2em"
                height="2em"
                viewBox="0 0 24 24"
              >
                <path d="M0 0h24v24H0z" fill="none" />
                <path
                  fill="currentColor"
                  d="M8.463 15.538Q7 14.075 7 12t1.463-3.537T12 7t3.538 1.463T17 12t-1.463 3.538T12 17t-3.537-1.463M5 13H1v-2h4zm18 0h-4v-2h4zM11 5V1h2v4zm0 18v-4h2v4zM6.4 7.75L3.875 5.325L5.3 3.85l2.4 2.5zm12.3 12.4l-2.425-2.525L17.6 16.25l2.525 2.425zM16.25 6.4l2.425-2.525L20.15 5.3l-2.5 2.4zM3.85 18.7l2.525-2.425L7.75 17.6l-2.425 2.525z"
                />
              </svg>
              <svg
                class="p-0.5 transition-[background-color,color] duration-200 motion-reduce:transition-none"
                :class="{ 'rounded-full bg-text text-bg': isDark }"
                xmlns="http://www.w3.org/2000/svg"
                width="2em"
                height="2em"
                viewBox="0 0 24 24"
              >
                <path d="M0 0h24v24H0z" fill="none" />
                <path
                  fill="currentColor"
                  d="M12 21q-3.75 0-6.375-2.625T3 12t2.625-6.375T12 3q.35 0 .688.025t.662.075q-1.025.725-1.638 1.888T11.1 7.5q0 2.25 1.575 3.825T16.5 12.9q1.375 0 2.525-.613T20.9 10.65q.05.325.075.662T21 12q0 3.75-2.625 6.375T12 21"
                />
              </svg>
            </button>
            <button
              class="h-12 items-center justify-between rounded-full border border-border bg-bg px-4 text-lg font-semibold text-text"
            >
              Login
            </button>
            <button
              class="h-12 items-center justify-between rounded-full border border-accent bg-accent-fill px-4 text-lg font-semibold text-on-accent"
            >
              Signup
            </button>
          </div>
        </div>
        <Transition
          v-bind="dropdownTransition"
          class="w-full md:absolute md:top-full md:left-0 md:border-b-2 md:border-border"
        >
          <NavDropdown
            v-if="openNavItem"
            :item="openNavItem"
            @close="openNavItem = null"
            class="w-full max-md:h-full md:flex"
          />
        </Transition>
      </div>
    </nav>
  </header>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useDark, useToggle } from '@vueuse/core';
import type { NavItem } from '../types/nav-bar.types';
import NavDropdown from './NavDropdown.vue';

const isDark = useDark();
const toggleDark = useToggle(isDark);
const isOpen = ref(false);
const isHidden = ref(false);
const openNavItem = ref<NavItem | null>(null);

const props = defineProps<{ items: NavItem[] }>();

// Animation classes for <Transition> (scanned by Tailwind as plain strings).
const dropdownTransition = {
  enterActiveClass: 'transition duration-200 ease-out motion-reduce:transition-none',
  enterFromClass: 'opacity-0 -translate-y-2',
  leaveActiveClass: 'transition duration-150 ease-in motion-reduce:transition-none',
  leaveToClass: 'opacity-0 -translate-y-2',
};

const iconTransition = {
  enterActiveClass: 'transition duration-150 ease-out motion-reduce:transition-none',
  enterFromClass: ' rotate-90',
  leaveActiveClass: 'transition duration-150 ease-in motion-reduce:transition-none',
  leaveToClass: '-rotate-90',
};

let lastScrollY = 0;

function toggleMenu() {
  isOpen.value = !isOpen.value;
}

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
