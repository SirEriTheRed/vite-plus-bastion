<!--
SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
SPDX-FileContributor: Azelann Borde

SPDX-License-Identifier: MIT
-->
<script setup lang="ts">
import { AvatarFallback, AvatarImage, AvatarRoot } from 'reka-ui';

import type { User } from '@vite-bastion/contracts';

// Avatar with initials fallback: shared by the assignees picker and the
// task cards. `decorative` hides the fallback text from screen readers when
// the avatar sits next to the user's name anyway.
withDefaults(defineProps<{ user: User; decorative?: boolean }>(), { decorative: true });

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
    <AvatarFallback
      class="flex size-full items-center justify-center bg-subtle text-xs font-bold text-text"
      :aria-hidden="decorative ? 'true' : undefined"
      :delay-ms="0"
    >
      {{ buildInitials(user.name) }}
    </AvatarFallback>
  </AvatarRoot>
</template>
