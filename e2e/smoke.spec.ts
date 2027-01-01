// SPDX-FileCopyrightText: 2026 vite-plus-bastion contributors
// SPDX-FileContributor: Azelann Borde
//
// SPDX-License-Identifier: MIT

import { test, expect } from '@playwright/test';

test.describe('Smoke tests', () => {
  test('homepage loads and shows kanban board', async ({ page }) => {
    await page.goto('/vite-plus-bastion/', { waitUntil: 'networkidle', timeout: 60000 });
    await expect(page.locator('text=Demo board')).toBeVisible({ timeout: 30000 });
    await expect(page.locator('text=Todo')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Add a new card')).toBeVisible({ timeout: 10000 });
  });

  test('API health endpoint responds', async ({ request }) => {
    const response = await request.get('http://localhost:3000/api/health');
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body.status).toBe('ok');
  });

  test('can create a card', async ({ page }) => {
    await page.goto('/vite-plus-bastion/', { waitUntil: 'networkidle', timeout: 60000 });
    await page.locator('text=Add a new card').first().click({ timeout: 10000 });
    await page.locator('input[placeholder="Title"]').fill('E2E test card');
    await page.locator('button:has-text("Create")').click({ timeout: 10000 });
    await expect(page.locator('text=E2E test card')).toBeVisible({ timeout: 10000 });
  });
});
