// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import { test, expect } from '@playwright/test';

test.describe('Smoke tests', () => {
  test('tasks page loads and shows empty kanban board', async ({ page }) => {
    await page.goto('/tasks', { waitUntil: 'networkidle', timeout: 60000 });
    // Empty board shows "Add a column" button
    await expect(page.locator('text=Add a column')).toBeVisible({ timeout: 30000 });
  });

  test('API health endpoint responds', async ({ request }) => {
    const response = await request.get('http://localhost:3000/api/health');
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body.status).toBe('ok');
  });

  test('can create a column', async ({ page }) => {
    await page.goto('/tasks', { waitUntil: 'networkidle', timeout: 60000 });
    await page.locator('text=Add a column').click({ timeout: 10000 });
    // Column drawer opens with "Create" button
    await expect(page.locator('button:has-text("Create")')).toBeVisible({ timeout: 10000 });
    await page.locator('input[placeholder="Title"]').fill('E2E test column');
    await page.locator('button:has-text("Create")').click({ timeout: 10000 });
    // Column appears in the board
    await expect(page.locator('text=E2E test column')).toBeVisible({ timeout: 10000 });
  });
});
