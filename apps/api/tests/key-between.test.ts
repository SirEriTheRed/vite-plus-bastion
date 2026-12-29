// SPDX-FileCopyrightText: 2026 EriTheRed aka Azelann Borde <azelann.borde@gmail.com>
//
// SPDX-License-Identifier: MIT

import { describe, expect, it } from 'vitest';

import { keyBetween } from '../src/modules/tasks/key-between.js';

describe(keyBetween, () => {
  it('places a key halfway between two neighbors', () => {
    expect.hasAssertions();

    expect(keyBetween('000001000000000', '000002000000000')).toBe('000001500000000');
  });

  it('fills the open ends of a column', () => {
    expect.hasAssertions();

    expect(keyBetween(null, '000001000000000')).toBe('000000499999999');
    expect(keyBetween('000001000000000', null)).toBe('500000500000000');
    expect(keyBetween(null, null)).toBe('499999999999999');
  });

  it('takes the last free slot when only one is left', () => {
    expect.hasAssertions();

    expect(keyBetween('000000000000005', '000000000000007')).toBe('000000000000006');
  });

  it('refuses to squeeze between adjacent keys', () => {
    expect.hasAssertions();

    expect(() => keyBetween('000000000000005', '000000000000006')).toThrow(
      'no position left between the neighboring tasks'
    );
  });
});
