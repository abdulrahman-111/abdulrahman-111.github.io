import { test, expect } from '@playwright/test';
test.use({ viewport: { width: 390, height: 844 }, contextOptions: { reducedMotion: 'reduce' } });
test('honors, AWS dates, preview and course evidence', async ({ page }) => {
  await page.goto('/');
  await page.locator('.aws').click();
  await expect(page.locator('article:target')).toContainText('May 25, 2029');
  await expect(page.locator('article:target img')).toBeVisible();
  await expect(page.locator('#honors')).toContainText('Dean’s List');
  await page.locator('#credential-search').fill('Stanford');
  await expect(page.locator('[data-credential]:visible')).toHaveCount(2);
  await expect(
    page.locator('[data-credential]:visible a[href*="coursera.org/verify/"]'),
  ).toHaveCount(2);
});
test('guided experiment can expand, share and exit from the keyboard', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/playground/');
  await page.locator('[data-lab-select=scheduler]').click();
  await expect(page.locator('[data-guide]')).toContainText('round robin');
  await page.locator('[data-focus-workspace]').click();
  await expect(page.locator('.is-expanded')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.locator('[data-share-lab]').click();
  await expect(page.locator('[data-share-status]')).toContainText('copied');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('/playground/?lab=scheduler');
  expect(copied).toContain('#sandbox');
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-focus-workspace]')).toHaveAttribute('aria-pressed', 'false');
});
test('architecture steps frame their connection on a phone', async ({ page }) => {
  await page.goto('/projects/cityfix/');
  await page.locator('.explore').click();
  const next = page.locator('[data-step=next]');
  for (let i = 0; i < 5; i++) {
    await next.click();
    await expect(page.locator('.step-title')).toContainText('Step ' + (i + 1));
    const line = await page.locator('.route.highlight').boundingBox();
    expect(line!.x).toBeGreaterThanOrEqual(0);
    expect(line!.x + line!.width).toBeLessThanOrEqual(390);
  }
  await expect(next).toBeDisabled();
  await page.locator('[data-step=previous]').click();
  await expect(page.locator('.step-title')).toContainText('Step 4');
  await page.locator('[data-action=reset]').click();
  await expect(page.locator('.route.highlight')).toHaveCount(0);
});
