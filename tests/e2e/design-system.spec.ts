import { expect, test } from '@playwright/test';

test('uses approved navy and mint tokens without grid background', async ({ page }) => {
  await page.goto('/');
  const theme = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    const body = getComputedStyle(document.body);
    return {
      canvas: root.getPropertyValue('--color-canvas').trim(),
      surface: root.getPropertyValue('--color-surface').trim(),
      text: root.getPropertyValue('--color-text').trim(),
      muted: root.getPropertyValue('--color-text-muted').trim(),
      accent: root.getPropertyValue('--color-accent').trim(),
      backgroundImage: body.backgroundImage,
    };
  });
  expect(theme).toEqual({
    canvas: '#080f1e',
    surface: '#101c30',
    text: '#ccd6f6',
    muted: '#a8b7cc',
    accent: '#42f5c8',
    backgroundImage: 'none',
  });
});

test('reveals content immediately when reduced motion is requested', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/has-js/);
  const transform = await page.evaluate(() => {
    const probe = document.createElement('div');
    probe.dataset.reveal = '';
    document.body.append(probe);
    return getComputedStyle(probe).transform;
  });
  expect(transform).toBe('none');
});

test('desktop rails expose public profiles and email without covering mobile', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'Desktop social links' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Email Abdelrahman' })).toBeVisible();

  await page.setViewportSize({ width: 768, height: 1024 });
  await expect(page.getByRole('navigation', { name: 'Desktop social links' })).toBeHidden();
  await expect(page.getByRole('link', { name: 'Email Abdelrahman' })).toBeHidden();
});

test('desktop social rail stays outside the content shell at its display threshold', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto('/');

  const socialRail = page.getByRole('navigation', { name: 'Desktop social links' });
  const contentShell = page.locator('.page-shell').first();
  await expect(socialRail).toBeVisible();
  const [rail, shell] = await Promise.all([socialRail.boundingBox(), contentShell.boundingBox()]);

  expect(rail).not.toBeNull();
  expect(shell).not.toBeNull();
  expect(rail!.x + rail!.width).toBeLessThanOrEqual(shell!.x);
});

test('opening sequence plays once per session', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.opening-sequence')).toHaveCount(0, { timeout: 3000 });
  await page.goto('/');
  const seq = page.locator('.opening-sequence');
  await expect(seq).toHaveAttribute('data-skipped', 'true');
  await expect(seq).toBeHidden();
});

test('3D icons render across core pages and respect reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const route of [
    '/',
    '/about/',
    '/projects/',
    '/blog/',
    '/blog/rv32i/',
    '/certifications/',
    '/resume/',
  ]) {
    await page.goto(route);
    const icons = page.locator('.icon-3d svg');
    expect(await icons.count(), route).toBeGreaterThan(0);
    const stillAnimating = await page
      .locator('.icon-3d .icon-3d__core')
      .evaluateAll(
        (els) => els.filter((el) => getComputedStyle(el).animationName !== 'none').length,
      );
    expect(stillAnimating, route).toBe(0);
  }
});
