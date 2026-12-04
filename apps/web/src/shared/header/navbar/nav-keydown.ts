// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
const OPEN_ITEM_SELECTOR = '[data-nav-link][data-nav-open]';

// Some controls are hidden per breakpoint (`md:hidden`): they are in the DOM
// but must not receive focus.
function getFocusableElements(root: HTMLElement | null): HTMLElement[] {
  if (!root) return [];
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => getComputedStyle(element).display !== 'none'
  );
}

function isTabKeyEvent(event: KeyboardEvent): boolean {
  return event.key === 'Tab' && !event.ctrlKey && !event.altKey && !event.metaKey;
}

// The single dropdown is rendered at the end of <nav> (only one is open at a
// time), so the browser's DOM-based tab order skips it: Tab jumps from one nav
// item straight to the next. This handler leaves the layout untouched and only
// rewrites focus at the dropdown's two boundaries; inside the dropdown, DOM
// order already walks the sections top to bottom, left to right.
export function handleNavKeydown(event: KeyboardEvent): void {
  if (!isTabKeyEvent(event)) return;

  const { currentTarget: root, target } = event;
  if (!(root instanceof HTMLElement) || !(target instanceof HTMLElement)) return;

  const dropdown = root.querySelector<HTMLElement>('[data-nav-dropdown]');
  if (!dropdown) return;

  // Forward Tab on the item that owns the open dropdown: step into it.
  const openItemLink = target.closest<HTMLElement>(OPEN_ITEM_SELECTOR);
  if (openItemLink && !event.shiftKey) {
    const first = getFocusableElements(dropdown)[0];
    if (!first) return;
    event.preventDefault();
    first.focus();
    return;
  }

  if (!dropdown.contains(target)) return;

  const owningLink = root.querySelector<HTMLElement>(OPEN_ITEM_SELECTOR);
  if (!owningLink) return;

  const focusableElements = getFocusableElements(dropdown);

  // Shift+Tab on the first dropdown element: back to the owning item, since the
  // dropdown sits at the end of the nav and would otherwise jump to the actions.
  if (event.shiftKey) {
    if (focusableElements[0] === target) {
      event.preventDefault();
      owningLink.focus();
    }
    return;
  }

  // Forward Tab on the last dropdown element: continue with the next nav item,
  // or with the action buttons when the owning item is the last one.
  if (focusableElements.at(-1) !== target) return;
  const nextItemLink = owningLink
    .closest('li')
    ?.nextElementSibling?.querySelector<HTMLElement>('[data-nav-link]');
  const actions = root.querySelector<HTMLElement>('[data-nav-actions]');
  const next = nextItemLink ?? getFocusableElements(actions)[0];
  if (!next) return;
  event.preventDefault();
  next.focus();
}
