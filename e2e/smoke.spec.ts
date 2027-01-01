// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import { test, expect } from '@playwright/test';

test.describe('Smoke tests', () => {
  test('homepage loads and shows marketing navigation', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle', timeout: 60000 });
    // Marketing page shows "Services" and "Tasks" in the nav
    await expect(page.locator('text=Services')).toBeVisible({ timeout: 30000 });
    await expect(page.locator('text=Tasks')).toBeVisible({ timeout: 10000 });
  });

  test('API health endpoint responds', async ({ request }) => {
    const response = await request.get('http://localhost:3000/api/health');
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body.status).toBe('ok');
  });

  test('can navigate to tasks page', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle', timeout: 60000 });
    await page.locator('text=Tasks').click({ timeout: 10000 });
    // Tasks page loads (may show empty board or project picker)
    await expect(page.locator('text=Add a column')).toBeVisible({ timeout: 30000 });
  });
});
