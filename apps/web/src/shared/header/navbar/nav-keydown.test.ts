// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { describe, expect, it } from 'vitest';

import { handleNavKeydown } from './nav-keydown';

interface NavFixture {
  services: HTMLElement;
  industries: HTMLElement;
  careers: HTMLElement;
  consulting: HTMLElement;
  strategy: HTMLElement;
  dropdown: HTMLElement;
}

const buildNavFixture = (): NavFixture => {
  document.body.innerHTML = `
    <nav>
      <ul>
        <li><a data-nav-link data-nav-open href="/services">Services</a></li>
        <li><a data-nav-link href="/industries">Industries</a></li>
        <li><a data-nav-link href="/careers">Careers</a></li>
      </ul>
      <div data-nav-actions><button type="button">Login</button></div>
      <div data-nav-dropdown>
        <button type="button" style="display: none">Close</button>
        <a href="/consulting">Consulting</a>
        <a href="/strategy">Strategy</a>
      </div>
    </nav>`;

  const select = (selector: string) => {
    const element = document.querySelector<HTMLElement>(selector);
    if (!element) throw new Error(`fixture: missing ${selector}`);
    return element;
  };

  const nav = select('nav');
  nav.addEventListener('keydown', handleNavKeydown);

  return {
    services: select('a[href="/services"]'),
    industries: select('a[href="/industries"]'),
    careers: select('a[href="/careers"]'),
    consulting: select('a[href="/consulting"]'),
    strategy: select('a[href="/strategy"]'),
    dropdown: select('[data-nav-dropdown]'),
  };
};

const handleTab = (element: HTMLElement, init: KeyboardEventInit = {}): KeyboardEvent => {
  const event = new KeyboardEvent('keydown', {
    key: 'Tab',
    bubbles: true,
    cancelable: true,
    ...init,
  });
  element.dispatchEvent(event);
  return event;
};

describe(handleNavKeydown, () => {
  it('steps into the dropdown from the nav item that owns it', () => {
    expect.hasAssertions();

    const { services, consulting } = buildNavFixture();
    services.focus();

    const event = handleTab(services);

    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(consulting);
  });

  it('moves to the next nav item after the last dropdown link', () => {
    expect.hasAssertions();

    const { strategy, industries } = buildNavFixture();
    strategy.focus();

    const event = handleTab(strategy);

    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(industries);
  });

  it('moves to the action buttons after the last nav item', () => {
    expect.hasAssertions();

    const { services, careers, strategy, dropdown } = buildNavFixture();
    services.removeAttribute('data-nav-open');
    careers.setAttribute('data-nav-open', '');
    strategy.focus();

    const event = handleTab(strategy);

    expect(event.defaultPrevented).toBe(true);
    expect(dropdown.contains(document.activeElement)).toBe(false);
    expect(document.activeElement?.textContent).toBe('Login');
  });

  it('returns to the owning nav item on Shift+Tab from the dropdown', () => {
    expect.hasAssertions();

    const { services, consulting } = buildNavFixture();
    consulting.focus();

    const event = handleTab(consulting, { shiftKey: true });

    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(services);
  });

  it('leaves Tab alone on a nav item that does not own the dropdown', () => {
    expect.hasAssertions();

    const { industries } = buildNavFixture();
    industries.focus();

    const event = handleTab(industries);

    expect(event.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(industries);
  });

  it('leaves Tab alone when the dropdown has no focusable content', () => {
    expect.hasAssertions();

    const { services, dropdown } = buildNavFixture();
    dropdown.innerHTML = '';
    services.focus();

    const event = handleTab(services);

    expect(event.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(services);
  });

  it('leaves Tab alone when no dropdown is open', () => {
    expect.hasAssertions();

    const { services, dropdown } = buildNavFixture();
    dropdown.remove();
    services.focus();

    const event = handleTab(services);

    expect(event.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(services);
  });

  it('ignores keys and modifiers other than plain Tab', () => {
    expect.hasAssertions();

    const { services } = buildNavFixture();
    services.focus();

    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    services.dispatchEvent(enter);
    const modifiedTab = handleTab(services, { ctrlKey: true });

    expect(enter.defaultPrevented).toBe(false);
    expect(modifiedTab.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(services);
  });
});
