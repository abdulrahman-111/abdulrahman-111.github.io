import { expect, test } from '@playwright/test';
test('sharing and revisiting a simulation restores the selected lab', async ({ page }) => {
  await page.goto('/?lab=pipeline#sandbox');
  await expect(page).toHaveURL(/playground\/\?lab=pipeline/);
  await page.locator('[data-lab-select=scheduler]').click();
  await expect(page).toHaveURL(/lab=scheduler/);
  await page.reload();
  await expect(page.locator('[data-lab-panel=scheduler]')).toBeVisible();
  await page.goBack();
  await expect(page.locator('[data-lab-panel=pipeline]')).toBeVisible();
  await page.locator('[data-fail-health]').check();
  await page.locator('[data-run-pipeline]').click();
  await page.locator('[data-rollback]').click();
  await expect(page.locator('[data-pipeline-status]')).toContainText('Rollback complete');
});
test('theme persists and keyboard search opens a paper', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-theme-toggle]').click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.keyboard.press('Control+k');
  await page.locator('#command-query').fill('wrapped weibull');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/research\/#paper-2/);
  await expect(page.locator('#paper-2')).toContainText('Submitted');
});
test('a competing pickup keeps its first owner until reset', async ({ page }) => {
  await page.goto('/blog/cityfix-solvethe17-hackathon-journey/');
  await page.locator('[data-collector=A]').click();
  await page.locator('[data-collector=B]').click();
  await expect(page.locator('.pickup output')).toContainText('409 Conflict for B. Collector A');
  await page.locator('[data-clear-pickup]').click();
  await expect(page.locator('.pickup output')).toContainText('Pickup open');
});
test('mobile visitors reach the award and work within the scroll budget', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('.award')).toBeInViewport();
  expect((await page.locator('.feature h3').first().boundingBox())!.y).toBeLessThan(1400);
  expect(await page.evaluate(() => document.body.scrollHeight)).toBeLessThan(5400);
});
