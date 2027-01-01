// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import { describe, expect, it, vi } from 'vitest';
import { createApp, defineComponent, h, nextTick } from 'vue';

import type { Component } from 'vue';
import type { User } from '@vite-bastion/contracts';
import UserAvatar from './UserAvatar.vue';
import UserAvatarList from './UserAvatarList.vue';
import * as usersApiService from './users-api.service';

const alice: User = { id: '1', name: 'Alice Martin', avatar: '' };

function createMountedHost(component: Component, props: Record<string, unknown>): () => void {
  const host = defineComponent({
    setup() {
      return () => h(component, props);
    },
  });
  const element = document.createElement('div');
  document.body.append(element);
  const app = createApp(host);
  app.mount(element);

  return () => {
    app.unmount();
    element.remove();
  };
}

describe('userAvatar', () => {
  it('shows the initials fallback when the avatar string is empty', async () => {
    expect.hasAssertions();

    const unmount = createMountedHost(UserAvatar, { user: alice });
    await nextTick();

    expect(document.body.textContent).toContain('AM');

    const fallback = document.body.querySelector('span span');

    expect(fallback?.className).toContain('bg-');
    expect(fallback?.className).not.toContain('bg-subtle');

    unmount();
  });

  it('resolves the user and shows its initials in the card list', async () => {
    expect.hasAssertions();

    const fetchUserMock = vi.spyOn(usersApiService, 'fetchUser').mockResolvedValue(alice);
    const unmount = createMountedHost(UserAvatarList, { userIds: ['1'] });
    await nextTick();
    await vi.waitFor(() => {
      expect(document.body.textContent).toContain('AM');
    });

    expect(fetchUserMock).toHaveBeenCalledWith('1');

    unmount();
  });

  it('keeps a person icon when the account cannot be resolved', async () => {
    expect.hasAssertions();

    vi.spyOn(usersApiService, 'fetchUser').mockRejectedValue(new Error('account gone'));
    const unmount = createMountedHost(UserAvatarList, { userIds: ['dead'] });
    await nextTick();

    expect(document.body.querySelector('svg')).not.toBeNull();

    unmount();
  });
});
