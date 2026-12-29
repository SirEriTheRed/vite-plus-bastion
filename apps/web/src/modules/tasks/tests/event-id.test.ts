/* eslint-disable vitest/no-hooks */
// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
//
// SPDX-License-Identifier: MIT

import { afterEach, describe, expect, it, vi } from 'vitest';

import { createEventId } from '../services/event-id';

function setRandomUUID(value: (() => string) | undefined): void {
  vi.stubGlobal('crypto', { randomUUID: value });
}

describe(createEventId, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('builds a contract-valid id when crypto.randomUUID is missing (insecure context)', () => {
    expect.hasAssertions();

    setRandomUUID(undefined);

    const eventId = createEventId();

    expect(eventId.length).toBeGreaterThanOrEqual(1);
    expect(eventId.length).toBeLessThanOrEqual(64);
    expect(createEventId()).not.toBe(eventId);
  });

  it('uses crypto.randomUUID when it exists', () => {
    expect.hasAssertions();

    setRandomUUID(() => 'uuid-from-crypto');

    expect(createEventId()).toBe('uuid-from-crypto');
  });
});
