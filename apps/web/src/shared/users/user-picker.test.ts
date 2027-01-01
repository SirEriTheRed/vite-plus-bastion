// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import { describe, expect, it } from 'vitest';
import { createApp, defineComponent, h, nextTick } from 'vue';

import type { User } from '@vite-bastion/contracts';
import UserPicker from './UserPicker.vue';

const users: User[] = [
  { id: '1', name: 'Alice Martin', avatar: '' },
  { id: '2', name: 'Bruno Lefebvre', avatar: '' },
];

interface MountResult {
  emitted: Record<string, unknown[][]>;
  unmount: () => void;
}

async function createPicker(options: {
  multiple?: boolean;
  selectedIds?: string[];
}): Promise<MountResult> {
  const emitted: Record<string, unknown[][]> = {};
  const host = defineComponent({
    setup() {
      return () =>
        h(UserPicker, {
          users,
          multiple: options.multiple ?? false,
          name: 'assignees',
          selectedIds: options.selectedIds ?? [],
          'onUpdate:selectedIds': (value: string[]) => {
            (emitted['update:selectedIds'] ??= []).push(value);
          },
          onSelect: (userId: string) => {
            (emitted['select'] ??= []).push([userId]);
          },
        });
    },
  });
  const element = document.createElement('div');
  document.body.append(element);
  const app = createApp(host);
  app.mount(element);
  document.body.querySelector<HTMLElement>('[aria-label="Toggle the user list"]')?.click();
  await nextTick();

  return {
    emitted,
    unmount: () => {
      app.unmount();
      element.remove();
    },
  };
}

describe('userPicker', () => {
  it('lists every provided user once opened', async () => {
    expect.hasAssertions();

    const picker = await createPicker({});
    const options = document.body.querySelectorAll('[role="option"]');

    expect(options).toHaveLength(2);
    expect(options[0]?.textContent).toContain('Alice Martin');

    picker.unmount();
  });

  it('emits the picked id and the full selection in multiple mode', async () => {
    expect.hasAssertions();

    const picker = await createPicker({ multiple: true });
    document.body.querySelectorAll<HTMLElement>('[role="option"]')[0]?.click();
    await nextTick();

    expect(picker.emitted['select']).toStrictEqual([['1']]);
    expect(picker.emitted['update:selectedIds']).toStrictEqual([['1']]);

    picker.unmount();
  });
});
