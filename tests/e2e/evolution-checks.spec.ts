import { expect, test } from '@playwright/test';

test('shared articles lead with headline and first sentence above the fold', async ({ page }) => {
  for (const viewport of [
    { width: 1366, height: 768 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    for (const url of [
      '/blog/tcp-field-notes-01-two-clocks/',
      '/blog/rv32i-01-single-cycle-datapath/',
    ]) {
      await page.goto(url);
      await page.evaluate(() => document.fonts.ready);
      const h1Box = await page.locator('article h1').boundingBox();
      const firstPBox = await page.locator('.article-prose p').first().boundingBox();
      expect(h1Box, `${url} h1 at ${viewport.width}`).not.toBeNull();
      expect(h1Box!.y + h1Box!.height, `${url} h1 bottom`).toBeLessThan(viewport.height);
      expect(firstPBox, `${url} first p at ${viewport.width}`).not.toBeNull();
      expect(firstPBox!.y, `${url} first p visible`).toBeLessThan(viewport.height);
    }
  }
});

test('mobile writing header stays a single compact sticky row without overflow at 320px and 390px', async ({
  page,
}) => {
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 320, height: 640 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto('/blog/');
    await page.evaluate(() => document.fonts.ready);
    const headerHeight = await page
      .locator('[data-writing-header]')
      .evaluate((el) => el.getBoundingClientRect().height);
    expect(headerHeight, `header height at ${viewport.width}`).toBeLessThanOrEqual(72);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow, `overflow at ${viewport.width}`).toBe(false);
  }
});

test('technical search variants match consistently across global, writing, and project search', async ({
  page,
}) => {
  await page.goto('/');
  await page.keyboard.press('Control+k');
  const globalInput = page.locator('#command-query');
  for (const term of ['riscv', 'risc-v', 'RISC\u2011V', 'risc v']) {
    await globalInput.fill(term);
    await expect(page.locator('.command-search__results a[href="/blog/rv32i/"]')).toBeVisible();
    await expect(
      page.locator('.command-search__results a[href="/projects/rv32i-cpu/"]'),
    ).toBeVisible();
    await expect(
      page.locator('.command-search__results a[href="/projects/rv32i-minios/"]'),
    ).toBeVisible();
  }
  await page.keyboard.press('Escape');

  await page.goto('/blog/');
  const blogInput = page.getByRole('searchbox', { name: 'Search articles' });
  for (const term of ['riscv', 'risc-v', 'RISC\u2011V', 'risc v']) {
    await blogInput.fill(term);
    await expect(page.locator('[data-blog-item]:visible'), term).toHaveCount(10);
  }
  await page.getByRole('button', { name: 'Read in lab order (1–10)' }).click();
  const orderedHrefs = await page
    .locator('[data-blog-item]:visible .post-card h2 a')
    .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
  expect(orderedHrefs[0]).toBe('/blog/rv32i-01-single-cycle-datapath/');
  expect(orderedHrefs[8]).toBe('/blog/scheduling-toward-a-minios/');
  expect(orderedHrefs[9]).toBe('/blog/rv32i-10-system-tests/');

  await page.goto('/projects/?q=RISC-V');
  await expect(page.locator('[data-project-count]')).toHaveText('2 of 12 projects');
  await expect(
    page
      .getByRole('navigation', { name: 'Project areas' })
      .getByRole('link', { name: /All areas/ }),
  ).toContainText('2');
  await expect(
    page
      .getByRole('navigation', { name: 'Project areas' })
      .getByRole('link', { name: /Systems programming/ }),
  ).toContainText('2');
});

test('light-mode cover badges maintain readable contrast', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('portfolio-theme', 'light'));
  await page.goto('/blog/');
  const contrast = await page
    .locator('.cover-badge')
    .first()
    .evaluate((el) => {
      const parse = (rgb: string) => {
        const m = rgb.match(/\d+(\.\d+)?/g);
        return m ? m.slice(0, 3).map(Number) : [0, 0, 0];
      };
      const lum = ([r, g, b]: number[]) => {
        const f = (c: number) => {
          const s = c / 255;
          return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        };
        return 0.2126 * f(r!) + 0.7152 * f(g!) + 0.0722 * f(b!);
      };
      const cs = getComputedStyle(el);
      const l1 = lum(parse(cs.color));
      const l2 = lum(parse(cs.backgroundColor));
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    });
  expect(contrast).toBeGreaterThanOrEqual(4.5);
});

test('code blocks provide a copy button and mobile TOC dialog opens cleanly', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/blog/tcp-field-notes-01-two-clocks/');
  const copyBtn = page.locator('.code-block .code-copy').first();
  await expect(copyBtn).toBeVisible();
  await expect(copyBtn).toHaveAttribute('aria-label', 'Copy code snippet');
  await copyBtn.click();
  await expect(copyBtn).toHaveText(/Copied|Failed/);

  await page.evaluate(() => window.scrollTo(0, 600));
  const fab = page.locator('[data-mobile-toc-open]');
  await expect(fab).toBeVisible();
  await fab.click();
  const dialog = page.locator('[data-mobile-toc-dialog]');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('filtered writing archive URL is restored on article return', async ({ page }) => {
  await page.goto('/blog/?q=tcp');
  await expect(page.locator('[data-blog-item]:visible')).not.toHaveCount(0);
  await page.locator('[data-blog-item]:visible .post-card h2 a').first().click();
  await page.waitForURL(/\/blog\/tcp-field-notes-/);
  const backLink = page.locator('[data-writing-return]');
  await expect(backLink).toHaveText('← Back to filtered results');
  await expect(backLink).toHaveAttribute('href', '/blog/?q=tcp');
  await backLink.click();
  await page.waitForURL(/\/blog\/\?q=tcp/);
});

test('ArchitectureMap modal caption stays inside dialog bounds at 1280x720', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/projects/rv32i-minios/');
  await page.locator('.map .explore').click();
  const dialog = page.locator('.map dialog.explorer');
  await expect(dialog).toBeVisible();
  const boxes = await page.evaluate(() => {
    const dlg = document.querySelector('.map dialog.explorer')?.getBoundingClientRect();
    const sel = document.querySelector('.map .selection')?.getBoundingClientRect();
    return { dlg, sel };
  });
  expect(boxes.dlg).not.toBeNull();
  expect(boxes.sel).not.toBeNull();
  expect(boxes.sel!.bottom).toBeLessThanOrEqual(boxes.dlg!.bottom + 1);
  expect(boxes.sel!.top).toBeGreaterThanOrEqual(boxes.dlg!.top);
  await page.keyboard.press('Escape');
});

test('mobile Topics menu keeps RSS and theme toggle above the fold at 320x640', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/blog/');
  await page.locator('.pub-topics-mobile__trigger').click();
  const footBox = await page.locator('.pub-more__foot--mobile').boundingBox();
  expect(footBox).not.toBeNull();
  expect(footBox!.y + footBox!.height).toBeLessThanOrEqual(640);
});
