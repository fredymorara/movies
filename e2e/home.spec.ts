import { test, expect } from '@playwright/test';

test('homepage loads and shows hero section', async ({ page }) => {
  await page.goto('/');

  // Check title
  await expect(page).toHaveTitle(/Flic/);

  // Check for the media sections (e.g. Trending)
  await expect(page.locator('h2').first()).toBeVisible({ timeout: 10000 });
});

test('search bar navigates to search page', async ({ page }) => {
  await page.goto('/');
  
  // Type into search input and press Enter
  const searchInput = page.locator('input[placeholder*="Search"]').first();
  await searchInput.fill('Inception');
  await searchInput.press('Enter');

  // URL should contain /search
  await expect(page).toHaveURL(/.*\/search\?q=Inception/);
});

test('watch page loads without creating tracking state in localStorage', async ({ page }) => {
  await page.goto('/movie/550/watch');

  // Click Play button
  const playButton = page.locator('button[aria-label*="Play"]').first();
  await expect(playButton).toBeVisible({ timeout: 15000 });
  await playButton.click();

  // Check player iframe is rendered
  const iframe = page.locator('iframe');
  await expect(iframe).toBeVisible({ timeout: 15000 });

  // Ensure no watch history or progress key is stored in localStorage
  const localStorageKeys = await page.evaluate(() => {
    return Object.keys(localStorage);
  });
  
  expect(localStorageKeys.filter(key => key.includes('history') || key.includes('progress') || key.includes('watch'))).toHaveLength(0);
});
