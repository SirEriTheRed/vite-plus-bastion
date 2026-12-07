// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { describe, expect, it, vi } from 'vitest';
import { createApp, defineComponent, h, nextTick } from 'vue';

import type { NavItem } from './nav-bar.types';
import NavBar from './NavBar.vue';

const routerLinkStub = defineComponent({
  props: { to: { type: String, required: true } },
  setup(props, { slots }) {
    return () => h('a', { href: props.to }, slots['default']?.());
  },
});

const items: NavItem[] = [
  {
    label: 'Services',
    to: '/services',
    sections: [
      {
        label: 'Section',
        items: [
          { label: 'Consulting', to: '/consulting' },
          { label: 'Strategy', to: '/strategy' },
        ],
      },
    ],
  },
  { label: 'Industries', to: '/industries' },
];

const requireElement = (root: ParentNode, selector: string): HTMLElement => {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`fixture: missing ${selector}`);
  return element;
};

const requireClosest = (element: Element, selector: string): HTMLElement => {
  const match = element.closest<HTMLElement>(selector);
  if (!match) throw new Error(`fixture: missing ${selector}`);
  return match;
};

const mountNavBar = () => {
  const app = createApp({ render: () => h(NavBar, { items }) });
  app.component('RouterLink', routerLinkStub);
  app.mount(document.body);
  return app;
};

const dispatchTab = (element: HTMLElement, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', {
    key: 'Tab',
    bubbles: true,
    cancelable: true,
    ...init,
  });
  element.dispatchEvent(event);
  return event;
};

describe('navbar keyboard tab order', () => {
  it('lets Tab walk from a nav item through its dropdown to the next nav item', async () => {
    expect.hasAssertions();

    const app = mountNavBar();

    const services = requireElement(document, 'a[href="/services"]');
    services.focus();
    await nextTick();

    // The focusin handler must have opened the dropdown and marked the item.
    expect(services.hasAttribute('data-nav-open')).toBe(true);

    const dropdown = requireElement(document, '[data-nav-dropdown]');

    // Simulate Tailwind `md:hidden` on the close button at desktop width.
    const closeButton = requireElement(dropdown, 'button');
    closeButton.style.display = 'none';

    const enterEvent = dispatchTab(services);

    expect(enterEvent.defaultPrevented).toBe(true);
    // First focusable in the dropdown is now its title link (was an h2).
    expect(document.activeElement?.textContent).toBe('Services');

    // Walk to a section link (happy-dom has no native Tab movement).
    const consulting = requireElement(dropdown, 'a[href="/consulting"]');
    consulting.focus();
    await nextTick();

    const strategy = requireElement(dropdown, 'a[href="/strategy"]');
    const exitEvent = dispatchTab(strategy);

    expect(exitEvent.defaultPrevented).toBe(true);
    expect(document.activeElement?.textContent.trim()).toBe('Industries');

    app.unmount();
  });
});

describe('navbar pointer interaction', () => {
  it('does not open the dropdown when the focus is not :focus-visible', async () => {
    expect.hasAssertions();

    const app = mountNavBar();

    const services = requireElement(document, 'a[href="/services"]');
    // happy-dom reports :focus-visible for every focus, so a tap focus (which
    // browsers do not match) has to be modelled by stubbing the check.
    const matchesSpy = vi.spyOn(services, 'matches').mockReturnValue(false);
    services.focus();
    await nextTick();

    expect(services.hasAttribute('data-nav-open')).toBe(false);
    expect(document.querySelector('[data-nav-dropdown]')).toBeNull();

    // Keyboard-like focus (matches :focus-visible) opens it.
    matchesSpy.mockRestore();
    services.blur();
    services.focus();
    await nextTick();

    expect(services.hasAttribute('data-nav-open')).toBe(true);

    app.unmount();
  });

  it('ignores pointerenter from touch but honours mouse', async () => {
    expect.hasAssertions();

    const app = mountNavBar();

    const services = requireElement(document, 'a[href="/services"]');
    const item = requireClosest(services, 'li');

    const touchEnter = new Event('pointerenter', { bubbles: false });
    Object.defineProperty(touchEnter, 'pointerType', { value: 'touch' });
    item.dispatchEvent(touchEnter);
    await nextTick();

    expect(document.querySelector('[data-nav-dropdown]')).toBeNull();

    const mouseEnter = new Event('pointerenter', { bubbles: false });
    Object.defineProperty(mouseEnter, 'pointerType', { value: 'mouse' });
    item.dispatchEvent(mouseEnter);
    await nextTick();

    expect(document.querySelector('[data-nav-dropdown]')).not.toBeNull();

    app.unmount();
  });
});
