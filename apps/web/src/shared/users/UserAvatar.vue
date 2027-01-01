<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
SPDX-FileContributor: Azelann Borde

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
import { AvatarFallback, AvatarImage, AvatarRoot } from 'reka-ui';

import type { User } from '@vite-bastion/contracts';

// Avatar with initials fallback: shared by the assignees picker and the
// task cards. The fallback sits on a per-user color picked from the palette
// and shows "?" for accounts that no longer resolve, so every surface
// renders the same way. `decorative` hides the fallback from screen readers
// when the avatar sits next to the user's name anyway.
withDefaults(defineProps<{ user: User; decorative?: boolean }>(), { decorative: true });

const FALLBACK_BACKGROUND_CLASSES = [
  'bg-brand-700',
  'bg-complement-700',
  'bg-success-700',
  'bg-warning-700',
  'bg-info-700',
];

function buildFallbackBackground(userId: string): string {
  let hash = 0;
  for (const character of userId) {
    hash = (hash + (character.codePointAt(0) ?? 0)) % FALLBACK_BACKGROUND_CLASSES.length;
  }
  return FALLBACK_BACKGROUND_CLASSES[hash] ?? 'bg-brand-700';
}

function buildInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 2);
}
</script>

<template>
  <AvatarRoot
    class="relative flex size-8 shrink-0 overflow-hidden rounded-full border-2 border-surface bg-subtle"
  >
    <AvatarImage
      :src="user.avatar"
      :alt="decorative ? '' : user.name"
      class="size-full object-cover"
    />
    <!-- reka never runs the delay timer when delayMs is 0 (falsy), which would hide this fallback forever -->
    <AvatarFallback
      class="flex size-full items-center justify-center text-xs font-bold text-white"
      :class="buildFallbackBackground(user.id)"
      :aria-hidden="decorative ? 'true' : undefined"
    >
      {{ buildInitials(user.name) || '?' }}
    </AvatarFallback>
  </AvatarRoot>
</template>
