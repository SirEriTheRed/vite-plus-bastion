/* eslint-disable vitest/no-hooks */
// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useBanner } from './use-banner';

describe(useBanner, () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useBanner().hideBanner();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('auto-dismisses the banner after the given delay', () => {
    expect.hasAssertions();

    const { banner, showBanner } = useBanner();

    showBanner('Changes saved successfully!', 'success', 5000);

    expect(banner.value.isVisible).toBe(true);
    expect(banner.value.message).toBe('Changes saved successfully!');
    expect(banner.value.type).toBe('success');

    vi.advanceTimersByTime(5000);

    expect(banner.value.isVisible).toBe(false);
  });

  it('keeps the banner visible by default (duration 0)', () => {
    expect.hasAssertions();

    const { banner, showBanner } = useBanner();

    showBanner('Sticky', 'warning');

    vi.advanceTimersByTime(60_000);

    expect(banner.value.isVisible).toBe(true);
  });

  it('restarts the timer when shown again quickly', () => {
    expect.hasAssertions();

    const { banner, showBanner } = useBanner();

    showBanner('First', 'info', 5000);
    vi.advanceTimersByTime(4000);
    showBanner('Second', 'info', 5000);

    vi.advanceTimersByTime(4000);

    expect(banner.value.isVisible).toBe(true);
    expect(banner.value.message).toBe('Second');

    vi.advanceTimersByTime(1000);

    expect(banner.value.isVisible).toBe(false);
  });

  it('hides the banner immediately', () => {
    expect.hasAssertions();

    const { banner, showBanner, hideBanner } = useBanner();

    showBanner('Temporary', 'danger', 0);
    hideBanner();

    expect(banner.value.isVisible).toBe(false);
  });
});
