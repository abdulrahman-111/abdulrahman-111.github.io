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
test('theme persists and keyboard search opens a project', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-theme-toggle]').click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.keyboard.press('Control+k');
  await page.locator('#command-query').fill('Warsha Hub');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/projects\/warsha-hub\/$/);
  await expect(page.locator('h1')).toContainText('Warsha Hub');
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

test('system layers link to the corresponding project without motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const links = page
    .getByRole('navigation', { name: 'Explore projects by system layer' })
    .getByRole('link');
  await expect(links).toHaveCount(3);
  await links.last().focus();
  await expect(page.locator('[data-layer="0"]').first()).toHaveCSS('opacity', '0.22');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/smart-attendance-system\/$/);
});

test('local walkthroughs are opt-in with text equivalents', async ({ page }) => {
  for (const id of ['cityfix', 'road-to-my-own-shell']) {
    await page.goto('/projects/' + id + '/');
    const video = page.locator('video');
    await expect(video).toHaveAttribute('preload', 'none');
    await expect(video).toHaveJSProperty('controls', true);
    await expect(video).toHaveJSProperty('autoplay', false);
    await expect(page.locator('#demo-text')).toBeVisible();
    const src = await video.getAttribute('src');
    expect((await page.request.get(src!)).ok()).toBe(true);
  }
});

test('all project diagrams expose a note for every step without scripts', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4321/projects/');
  const urls = await page
    .locator('#project-results .project-card h3 a')
    .evaluateAll((links) => links.map((a) => (a as HTMLAnchorElement).href));
  expect(urls).toHaveLength(12);
  for (const url of urls) {
    await page.goto(url);
    const steps = page.locator('.architecture details');
    expect(await steps.count()).toBeGreaterThan(0);
    for (const step of await steps.all()) {
      await step.locator('summary').focus();
      await page.keyboard.press('Enter');
      await expect(step.locator('.architecture__note')).toHaveText(/\S/);
    }
  }
  await context.close();
});
