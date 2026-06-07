import { test, expect } from '@playwright/test';

test('homepage loads and shows hero section', async ({ page }) => {
  await page.goto('/');

  // Check title
  await expect(page).toHaveTitle(/Flic/);

  // Check for the Continue Watching or Trending section (might take time to load)
  await expect(page.locator('h2').first()).toBeVisible({ timeout: 10000 });
});

test('navigation to search works', async ({ page }) => {
  await page.goto('/');
  
  // Click search icon/link
  await page.locator('a[href="/search"]').click();

  // URL should contain /search
  await expect(page).toHaveURL(/.*\/search/);
});
