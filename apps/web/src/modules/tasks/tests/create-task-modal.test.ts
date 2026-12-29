/* eslint-disable vitest/no-hooks */
// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp, defineComponent, h, nextTick } from 'vue';

import CreateTaskModal from '../components/CreateTaskModal.vue';
import * as tasksApiService from '../services/tasks-api.service';

const priorities = [
  { id: 1, label: 'Must', color: '#dc2626' },
  { id: 2, label: 'Should', color: '#d97706' },
];
const tags = [{ id: 1, label: 'home', color: '#2563eb' }];
const users = [
  { id: '1', name: 'Alice Martin', avatar: 'https://example.com/alice.png' },
  { id: '2', name: 'Bruno Lefebvre', avatar: 'https://example.com/bruno.png' },
];

const createdTask = {
  id: 9,
  title: 'Hello',
  description: 'World',
  priorityId: 1,
  position: '000001000000000',
};

interface MountResult {
  element: HTMLElement;
  unmount: () => void;
  emitted: Record<string, unknown[][]>;
}

function createModalHost(open: boolean, rememberEvent: () => void): MountResult {
  const emitted: Record<string, unknown[][]> = {};
  const host = defineComponent({
    setup() {
      return () =>
        h(CreateTaskModal, {
          columnId: 3,
          priorities,
          tags,
          users,
          open,
          rememberEvent,
          onCreated: (payload: unknown) => {
            emitted['created'] = [...(emitted['created'] ?? []), [payload]];
          },
          onError: (payload: unknown) => {
            emitted['error'] = [...(emitted['error'] ?? []), [payload]];
          },
          onClose: () => {
            emitted['close'] = [...(emitted['close'] ?? []), []];
          },
        });
    },
  });
  const element = document.createElement('div');
  document.body.appendChild(element);
  const app = createApp(host);
  app.mount(element);
  return {
    element,
    unmount: () => {
      app.unmount();
      element.remove();
    },
    emitted,
  };
}

// the reka Dialog portals its content into document.body, not into the host
function findDialog(): HTMLElement | null {
  return document.body.querySelector('[role="dialog"]');
}

function requireElement(root: ParentNode, selector: string): HTMLElement {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`fixture: missing ${selector}`);
  return element;
}

function getDialogContent(): HTMLElement {
  const dialog = findDialog();
  if (!dialog) throw new Error('fixture: dialog is not open');
  return dialog;
}

describe('createTaskModal', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('stays hidden while closed', async () => {
    expect.hasAssertions();

    const mounted = createModalHost(false, vi.fn<() => void>());
    await nextTick();

    expect(findDialog()).toBeNull();

    mounted.unmount();
  });

  it('renders the form fields while open', async () => {
    expect.hasAssertions();

    const mounted = createModalHost(true, vi.fn<() => void>());
    await nextTick();
    const dialog = getDialogContent();

    expect(dialog).not.toBeNull();
    expect(Boolean(requireElement(dialog, 'input[name="title"]'))).toBe(true);
    expect(Boolean(requireElement(dialog, 'textarea[name="description"]'))).toBe(true);

    mounted.unmount();
  });

  it('creates the task and emits created with the server response', async () => {
    expect.hasAssertions();

    const rememberEvent = vi.fn<() => void>();
    const createTaskMock = vi.spyOn(tasksApiService, 'createTask').mockResolvedValue(createdTask);
    const mounted = createModalHost(true, rememberEvent);
    await nextTick();
    const dialog = getDialogContent();

    const titleInput = requireElement(dialog, 'input[name="title"]') as HTMLInputElement;
    titleInput.value = 'Hello';
    titleInput.dispatchEvent(new Event('input'));
    const descriptionInput = requireElement(
      dialog,
      'textarea[name="description"]'
    ) as HTMLTextAreaElement;
    descriptionInput.value = 'World';
    descriptionInput.dispatchEvent(new Event('input'));
    await nextTick();

    requireElement(dialog, 'form').dispatchEvent(new Event('submit'));
    await vi.waitFor(() => {
      expect(mounted.emitted['created']).toHaveLength(1);
    });

    expect(rememberEvent).toHaveBeenCalledTimes(1);
    expect(createTaskMock).toHaveBeenCalledWith(
      expect.objectContaining({ columnId: 3, title: 'Hello', description: 'World' })
    );
    expect(mounted.emitted['created']).toStrictEqual([[createdTask]]);

    mounted.unmount();
  });

  it('emits error and keeps the form filled when the server refuses', async () => {
    expect.hasAssertions();

    const createTaskMock = vi
      .spyOn(tasksApiService, 'createTask')
      .mockRejectedValue(new Error('boom'));
    const mounted = createModalHost(true, vi.fn<() => void>());
    await nextTick();
    const dialog = getDialogContent();

    const titleInput = requireElement(dialog, 'input[name="title"]') as HTMLInputElement;
    titleInput.value = 'Hello';
    titleInput.dispatchEvent(new Event('input'));
    await nextTick();

    requireElement(dialog, 'form').dispatchEvent(new Event('submit'));
    await vi.waitFor(() => {
      expect(mounted.emitted['error']).toHaveLength(1);
    });

    expect(createTaskMock).toHaveBeenCalledTimes(1);
    expect((requireElement(dialog, 'input[name="title"]') as HTMLInputElement).value).toBe('Hello');

    mounted.unmount();
  });

  it('refuses an empty title', async () => {
    expect.hasAssertions();

    const createTaskMock = vi.spyOn(tasksApiService, 'createTask').mockResolvedValue({} as never);
    const mounted = createModalHost(true, vi.fn<() => void>());
    await nextTick();
    const dialog = getDialogContent();

    requireElement(dialog, 'form').dispatchEvent(new Event('submit'));
    await nextTick();
    await Promise.resolve();

    expect(createTaskMock).not.toHaveBeenCalled();

    mounted.unmount();
  });
});
