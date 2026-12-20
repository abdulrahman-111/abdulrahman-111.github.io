import { expect, test } from '@playwright/test';

test('TCP Field Notes preserves reading order, full-resolution figures and source links', async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/blog/tag/tcp-field-notes/');
  const links = await page
    .locator('.post-card h2 a')
    .evaluateAll((nodes) => nodes.map((a) => a.getAttribute('href')!));
  expect(links).toHaveLength(3);
  const feed = await (await request.get('/rss.xml')).text();
  for (const [i, link] of links.entries()) {
    expect(link).toContain('tcp-field-notes-0' + (i + 1));
    expect(feed).toContain(link);
    await page.goto(link);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await expect(page.locator('.tcp-series [aria-current]')).toHaveAttribute('href', link);
    const figures = page.locator('.article-prose figure img');
    await expect(figures).toHaveCount([7, 9, 10][i]!);
    expect(
      await figures.evaluateAll(async (images) =>
        Promise.all(
          images.map(async (el) => {
            const image = el as HTMLImageElement;
            image.loading = 'eager';
            await image.decode();
            return image.naturalWidth > 0 && !!image.alt;
          }),
        ),
      ),
    ).not.toContain(false);
    await figures.first().click();
    await expect(page.getByRole('dialog', { name: 'Image preview' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.article-prose a[href*="rfc-editor.org"]')).toHaveCount(
      [2, 3, 3][i]!,
    );
    await expect(page.locator('.article-prose a[href$=".md"]')).toHaveCount(0);
  }
});
