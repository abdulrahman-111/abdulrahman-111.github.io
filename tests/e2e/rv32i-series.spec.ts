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
  const downloads = await page
    .locator('.files a[download]')
    .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href')?.split('/').pop()));
  expect(downloads.sort()).toEqual(['integration.hex', 'registers.json', 'trace.csv']);
  await expect(page.locator('.gallery a[data-image-viewer]')).toHaveCount(33);
  const gallery = await page
    .locator('.gallery a[data-image-viewer]')
    .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href')));
  const diagrams = new Set<string>();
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
    const links = await page
      .locator('.article-prose figure a[data-image-viewer]')
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href')!));
    for (const link of links) diagrams.add(link);
    await expect(page.locator('video[controls][poster]')).toHaveAttribute('preload', 'none');
    await expect(page.locator('.article-prose a[href$=".md"]')).toHaveCount(0);
  }
  expect([...diagrams].sort()).toEqual(gallery.sort());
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

test('course replays the trace, saves completed labs and links readings back to wiring steps', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/blog/');
  await page.locator('.course').click();
  const trace = page.locator('[data-trace]');
  await expect(trace.locator('.stages b')).toHaveText(['0x10', '0x0c', '0x08', '0x04', '0x00']);
  await expect(trace.locator('.stages small')).toHaveText([
    'LW x4',
    'SW x3',
    'ADD x3',
    'ADDI x2',
    'ADDI x1',
  ]);
  await trace.getByText('Load stall', { exact: true }).click();
  await expect(trace.locator('output')).toHaveText('Edge 6 / 30');
  await trace.getByRole('button', { name: /Next/ }).click();
  await expect(trace.locator('.stages b')).toHaveText(['0x18', '0x14', '—', '0x10', '0x0c']);
  await trace.getByText('Redirect', { exact: true }).click();
  await trace.locator('input').press('ArrowRight');
  await expect(trace.locator('.stages b')).toHaveText(['0x20', '—', '—', '0x18', '0x14']);
  await trace.locator('input').press('End');
  await expect(trace.getByRole('button', { name: /Next/ })).toBeDisabled();
  await page.locator('.lessons input').first().check();
  await page.reload();
  await expect(page.locator('[data-count]')).toContainText('1 of 4');
  await page.locator('.chapter').nth(1).click();
  await page.getByRole('link', { name: /Open lab 2/ }).click();
  await expect(page.locator('#lesson-2 > details')).toHaveAttribute('open', '');
});
