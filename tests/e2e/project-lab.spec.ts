import { expect, test } from '@playwright/test';

test('pipeline gate blocks downstream deployment and can recover', async ({ page }) => {
  await page.goto('/playground/#sandbox');
  await page.getByLabel('Inject a failing test').check();
  await page.getByRole('button', { name: 'Run pipeline' }).click();
  await expect(page.locator('[data-pipeline-status]')).toContainText('Tests failed');
  await expect(page.locator('[data-state="blocked"]')).toHaveCount(4);
  await page.getByLabel('Inject a failing test').uncheck();
  await page.getByRole('button', { name: 'Run pipeline' }).click();
  await expect(page.locator('[data-state="passed"]')).toHaveCount(6);
});

test('peer and scheduling simulations respond to user inputs', async ({ page }) => {
  await page.goto('/playground/#sandbox');
  await page.getByRole('button', { name: /Peer recommendations/ }).click();
  await page.getByLabel('ML', { exact: true }).uncheck();
  await page.getByLabel('Python', { exact: true }).uncheck();
  await expect(page.locator('[data-peer-results]')).toContainText('Choose at least one');
  await page.getByLabel('Docker', { exact: true }).check();
  await expect(page.locator('[data-peer-results] li').first()).toContainText('Sara');
  await page.getByRole('button', { name: /CPU scheduling/ }).click();
  await page.locator('#quantum').fill('8');
  await expect(page.locator('[data-schedule] span')).toHaveCount(3);
  await expect(page.locator('[data-schedule-summary]')).toContainText('15 total time units');
});

test('project lab links open the relevant simulation', async ({ page }) => {
  await page.goto('/projects/rv32i-minios/');
  await page.getByRole('link', { name: 'Compare scheduling policies' }).click();
  await expect(page.locator('[data-lab-panel="scheduler"]')).toBeVisible();
});

test('certificate viewer opens, closes with Escape, and restores focus', async ({ page }) => {
  await page.goto('/certifications/');
  const preview = page.locator('a[data-image-viewer]').first();
  await preview.click();
  await expect(page.getByRole('dialog', { name: 'Image preview' })).toBeVisible();
  await expect(page.locator('.image-viewer img')).toHaveJSProperty('naturalWidth', 1200);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(preview).toBeFocused();
});

test('reduced motion disables the introduction and signal animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.opening-sequence')).toBeHidden();
  expect(
    await page
      .locator('.signal-flow')
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
  ).toBe('none');
});

test('opening sequence does not block hero and respects pause toggle', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.opening-sequence')).toHaveCount(0, { timeout: 3000 });
  await expect(
    page.getByRole('heading', { level: 1, name: 'Abdelrahman Gomaa Hassaan' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Pause animation' }).click();
  expect(
    await page
      .locator('.signal-flow')
      .first()
      .evaluate((el) => getComputedStyle(el).animationPlayState),
  ).toBe('paused');
});

test('project and certificate images remain accessible without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/playground/');
  await expect(page.locator('[data-lab-panel]')).toHaveCount(5);
  await expect(page.locator('[data-lab-panel="scheduler"]')).toBeVisible();
  await page.goto('/certifications/');
  await page.locator('a[data-image-viewer]').first().click();
  await expect(page).toHaveURL(/\.webp$/);
  await context.close();
});

test('running the pipeline preserves stage layout and distinct state colors', async ({ page }) => {
  await page.goto('/playground/#sandbox');
  const stage = page.locator('[data-pipeline-stages] li').first();
  const padding = await stage.evaluate((el) => getComputedStyle(el).padding);
  await page.getByLabel('Inject a failing test').check();
  await page.getByRole('button', { name: 'Run pipeline' }).click();
  expect(await stage.evaluate((el) => getComputedStyle(el).padding)).toBe(padding);
  const colors = await page
    .locator('[data-pipeline-stages] li')
    .evaluateAll((els) => els.slice(0, 3).map((el) => getComputedStyle(el).color));
  expect(new Set(colors).size).toBe(3);
});

test('image viewer offers the original image for inspecting small details', async ({ page }) => {
  await page.goto('/certifications/');
  const trigger = page.locator('a[data-image-viewer]').first();
  const source = await trigger.getAttribute('href');
  await trigger.click();
  await expect(
    page.getByRole('dialog').getByRole('link', { name: 'Open full-size image' }),
  ).toHaveAttribute('href', new URL(source!, page.url()).href);
});

test('returning to a visible tab keeps offscreen status animation paused', async ({ page }) => {
  await page.goto('/');
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect(page.locator('.systems-status')).toHaveClass(/is-outside/);
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  expect(
    await page
      .locator('.signal-flow')
      .first()
      .evaluate((el) => getComputedStyle(el).animationPlayState),
  ).toBe('paused');
});

test('all twelve project thumbnails decode successfully', async ({ page }) => {
  await page.goto('/projects/');
  const images = page.locator('#project-results .project-card__image img');
  await expect(images).toHaveCount(12);
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
  }
});
