import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('RV32I series links every lab, full-size circuit and chapter in reading order', async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/blog/rv32i/');
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await expect(page.locator('.files a[download]')).toHaveCount(4);
  await expect(page.locator('.gallery a[data-image-viewer]')).toHaveCount(33);
  const chapters = await page
    .locator('.chapter')
    .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href')!));
  expect(chapters).toHaveLength(4);
  const feed = await (await request.get('/rss.xml')).text();
  for (const [i, href] of chapters.entries()) {
    expect(href).toContain('/blog/rv32i-0' + (i + 1));
    expect(feed).toContain(href);
    await page.goto(href);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), href).toBe(320);
    await expect(page.locator('.cpu-series [aria-current]')).toHaveAttribute('href', href);
    await expect(page.locator('.article-prose figure')).toHaveCount(i < 2 ? 6 : 8);
    await expect(page.locator('video[controls][poster]')).toHaveAttribute('preload', 'none');
    await expect(page.locator('.article-prose a[href$=".md"]')).toHaveCount(0);
  }
});

test('the CPU guide and a chapter pass automated accessibility checks', async ({ page }) => {
  for (const href of ['/blog/rv32i/', '/blog/rv32i-01-single-cycle-datapath/']) {
    await page.goto(href);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations, href).toEqual([]);
  }
});

test('readers can open the series without visiting a chapter', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  for (const route of [
    '/',
    '/blog/',
    '/blog/category/systems-programming/',
    '/blog/tag/rv32i-in-logisim/',
    '/projects/rv32i-minios/',
  ]) {
    await page.goto(route);
    await page.locator('main a[href="/blog/rv32i/"]').first().click({ timeout: 5000 });
    await expect(page).toHaveURL('/blog/rv32i/');
    await expect(page.locator('.chapter')).toHaveCount(4);
  }
});
