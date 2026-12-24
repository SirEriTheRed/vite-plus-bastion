// SPDX-FileCopyrightText: 2026 ts-bastion contributors
// SPDX-FileContributor: EriTheRed aka Azelann Borde <azelann.borde@gmail.com>
//
// SPDX-License-Identifier: MIT

import { describe, expect, it } from 'vitest';

import { getPendingMigrations } from '../src/shared/infrastructure/migrate.js';

describe(getPendingMigrations, () => {
  it('returns every file when nothing is applied yet', () => {
    expect.hasAssertions();

    const pending = getPendingMigrations(['0001_auth.sql', '0002_tasks.sql'], []);

    expect(pending).toStrictEqual(['0001_auth.sql', '0002_tasks.sql']);
  });

  it('returns nothing when every file is already applied', () => {
    expect.hasAssertions();

    const pending = getPendingMigrations(
      ['0001_auth.sql', '0002_tasks.sql'],
      ['0001_auth.sql', '0002_tasks.sql']
    );

    expect(pending).toStrictEqual([]);
  });

  it('returns only the files missing from the ledger', () => {
    expect.hasAssertions();

    const pending = getPendingMigrations(
      ['0001_auth.sql', '0002_tasks.sql', '0003_tags.sql'],
      ['0001_auth.sql']
    );

    expect(pending).toStrictEqual(['0002_tasks.sql', '0003_tags.sql']);
  });
});
