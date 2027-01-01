// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import { test, expect } from '@playwright/test';

test.describe('Smoke tests', () => {
  test('homepage loads and shows kanban board', async ({ page }) => {
    await page.goto('/vite-plus-bastion/');
    await expect(page.locator('text=Demo board')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Todo')).toBeVisible();
    await expect(page.locator('text=Add a new card')).toBeVisible();
  });

  test('API health endpoint responds', async ({ request }) => {
    const response = await request.get('http://localhost:3000/api/health');
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body.status).toBe('ok');
  });

  test('can create a card', async ({ page }) => {
    await page.goto('/vite-plus-bastion/');
    await page.locator('text=Add a new card').first().click();
    await page.locator('input[placeholder="Title"]').fill('E2E test card');
    await page.locator('button:has-text("Create")').click();
    await expect(page.locator('text=E2E test card')).toBeVisible({ timeout: 5000 });
  });
});
