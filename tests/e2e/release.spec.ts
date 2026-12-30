import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

test.use({ contextOptions: { reducedMotion: 'reduce' }, viewport: { width: 320, height: 844 } });
for (const theme of ['dark', 'light']) {
  test('mobile layouts and accessibility in ' + theme, async ({ page }) => {
    test.setTimeout(90000);
    await page.addInitScript((t) => localStorage.setItem('portfolio-theme', t), theme);
    for (const route of [
      '/about/',
      '/journey/',
      '/assessment/',
      '/playground/cluster/',
      '/playground/models/',
    ]) {
      await page.goto(route);
      if (route === '/journey/') await page.waitForURL('**/about/#journey');
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBe(320);
      await expect(page.locator('main h1')).toHaveCount(1);
      const issues = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      expect(issues.violations, route).toEqual([]);
      if (route.endsWith('models/'))
        await expect(page.locator('#plot')).toHaveScreenshot('neighbors-' + theme + '.png', {
          maxDiffPixelRatio: 0.015,
        });
    }
  });
}

test('node failure, recovery and deployment change throughput', async ({ page }) => {
  await page.goto('/playground/cluster/');
  await page.locator('#failure').click();
  await expect(page.locator('#dropped')).toContainText('30');
  await page.locator('#failure').click();
  await expect(page.locator('#health')).toContainText('HEALTHY');
  await page.locator('#deployment').click();
  await expect(page.locator('#served')).toContainText(/^0 /);
});

test('neighbors and evaluation respond to keyboard input', async ({ page }) => {
  await page.goto('/playground/models/');
  await expect(page.locator('#edges line')).toHaveCount(5);
  await page.locator('#k').press('Home');
  await expect(page.locator('#edges line')).toHaveCount(1);
  await page.locator('#threshold').press('Home');
  await expect(page.locator('#tn')).toHaveText('0');
  await expect(page.locator('#fn')).toHaveText('0');
});

test('diagram selection, zoom and keyboard dismissal', async ({ page }) => {
  await page.goto('/projects/cityfix/');
  await page.locator('.explore').click();
  await page.locator('.interactive-node').first().press('Enter');
  await expect(page.locator('.route.highlight').first()).toBeVisible();
  const initialZoom = Number.parseInt(
    (await page.locator('.zoom-status').textContent()) ?? '100',
    10,
  );
  expect(initialZoom).toBeLessThanOrEqual(100);
  await page.locator('[data-action="zoom-in"]').click();
  await expect(page.locator('.zoom-status')).toHaveText(`${initialZoom + 25}%`);
  await page.keyboard.press('Escape');
  await expect(page.locator('.explore')).toBeFocused();
});

test('study consent, export and deletion', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.study-bar')).toHaveCount(0);
  await page.goto('/assessment/');
  await page.locator('#begin').click();
  await page.locator('.study-bar').getByText('Done', { exact: true }).click();
  await expect(page.locator('#outcomes li')).toHaveCount(1);
  const download = page.waitForEvent('download');
  await page.locator('#download').click();
  expect(JSON.parse(readFileSync(await (await download).path(), 'utf8')).tasks[0].completed).toBe(
    true,
  );
  await page.locator('#erase').click();
  await expect(page.locator('#results')).toBeHidden();
  expect(await page.evaluate(() => sessionStorage.getItem('portfolio-study-v1'))).toBeNull();
});

test('all built pages resolve internal links and stay under 50 KB of compressed scripts', async ({
  page,
}) => {
  const paths = readdirSync('dist', { recursive: true, encoding: 'utf8' }).map((path) =>
    path.replaceAll('\\', '/'),
  );
  const html = Object.fromEntries(
    paths
      .filter((f) => f.endsWith('.html'))
      .map((f) => ['/' + f.replace(/index\.html$/, ''), readFileSync('dist/' + f, 'utf8')]),
  );
  const { missing, scripts } = await page.evaluate(
    ({ html, paths }) => {
      const base = 'https://abdulrahman-111.github.io';
      const docs = new Map(
        Object.entries(html).map(([path, source]) => [
          path,
          new DOMParser().parseFromString(source, 'text/html'),
        ]),
      );
      const missing: string[] = [];
      const scripts: Record<string, { src: string; text: string }[]> = {};
      for (const [path, doc] of docs) {
        for (const el of doc.querySelectorAll('a[href],img[src],script[src]')) {
          const url = new URL(el.getAttribute('href') ?? el.getAttribute('src')!, base + path);
          // The companion GitHub Pages deployment has its own build.
          if (url.origin !== base || url.pathname.startsWith('/riscVisualizer/')) continue;
          const target = decodeURIComponent(url.pathname);
          const dest = docs.get(target);
          if (
            (!dest && !paths.includes(target.slice(1))) ||
            (dest && url.hash && !dest.getElementById(decodeURIComponent(url.hash.slice(1))))
          )
            missing.push(path + ' → ' + url.href);
        }
        scripts[path] = [...doc.scripts]
          .filter((s) => !s.type || ['module', 'text/javascript'].includes(s.type))
          .map((s) => ({ src: s.getAttribute('src') || '', text: s.textContent || '' }));
      }
      return { missing, scripts };
    },
    { html, paths },
  );
  expect(missing).toEqual([]);
  let peak = 0;
  for (const [path, items] of Object.entries(scripts)) {
    const bytes = items.reduce(
      (sum, s) => sum + gzipSync(s.src ? readFileSync('dist' + s.src) : s.text).length,
      0,
    );
    expect(bytes, path).toBeLessThan(50000);
    peak = Math.max(peak, bytes);
  }
  console.log(Object.keys(html).length + ' pages, peak compressed script tags ' + peak + ' bytes');
});
