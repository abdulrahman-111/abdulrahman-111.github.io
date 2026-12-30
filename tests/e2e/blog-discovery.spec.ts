import { expect, test } from '@playwright/test';

test('searches, sorts, switches view, and restores URL state', async ({ page }) => {
  await page.goto('/blog/');
  const search = page.getByRole('searchbox', { name: 'Search articles' });
  await search.fill('systems shell');
  await expect(page.locator('[data-blog-item]:visible')).toHaveCount(5);
  await expect(page.getByText('5 articles')).toBeVisible();

  await page.getByLabel('Sort articles').selectOption('oldest');
  const visibleTitles = page.locator('[data-blog-item]:visible .post-card h2');
  await expect(visibleTitles.first()).toContainText('My First Linux Utility');

  await page.getByRole('button', { name: 'Compact list' }).click();
  await expect(page.locator('blog-discovery')).toHaveAttribute('data-view', 'list');
  await expect(page).toHaveURL(/q=systems\+shell/);
  await expect(page).toHaveURL(/sort=oldest/);
  await expect(page).toHaveURL(/view=list/);

  await page.reload();
  await expect(search).toHaveValue('systems shell');
  await expect(page.locator('blog-discovery')).toHaveAttribute('data-view', 'list');
});

test('shows every article when JavaScript is disabled', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4321/blog/');
  await expect(page.locator('.post-card h2')).toHaveCount(22);
  await expect(page.getByRole('link', { name: 'Kubernetes' }).first()).toBeVisible();
  await context.close();
});

test('writing index leads with course and series entry cards', async ({ page }) => {
  await page.goto('/blog/');
  const entries = page.locator('.features a.entry-card');
  await expect(entries).toHaveCount(2);
  await expect(entries.nth(0)).toHaveAttribute('href', '/blog/rv32i/');
  await expect(entries.nth(0)).toContainText('From RISC');
  await expect(entries.nth(1)).toHaveAttribute('href', '/blog/tcp-field-notes-01-two-clocks/');
  await expect(entries.nth(1)).toContainText('TCP Field Notes');
});

test('article covers render animated identity artwork and respect reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/blog/');
  const stages = page.locator('.blog__grid .cover .cover-stage svg');
  await expect(stages).toHaveCount(22);
  // Cards stay calm (paused) at rest and animate on intentional hover.
  const firstCard = page.locator('.blog__grid .post-card').first();
  await firstCard.hover();
  const runningOnHover = await firstCard
    .locator('.cover .cover-stage [class*="anim-"]')
    .evaluateAll(
      (els) =>
        els.filter(
          (el) =>
            getComputedStyle(el).animationName !== 'none' &&
            getComputedStyle(el).animationPlayState === 'running',
        ).length,
    );
  expect(runningOnHover).toBeGreaterThan(0);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  const stillRunning = await page
    .locator('.blog__grid .cover .cover-stage [class*="anim-"]')
    .evaluateAll((els) => els.filter((el) => getComputedStyle(el).animationName !== 'none').length);
  expect(stillRunning).toBe(0);
});

test('post cards expose Hashnode-style metadata and tag pills', async ({ page }) => {
  await page.goto('/blog/');
  const cards = page.locator('.blog__grid .post-card');
  await expect(cards).toHaveCount(22);
  for (const card of await cards.all()) {
    await expect(card.locator('.post-card__byline')).toContainText('Abdelrahman Gomaa');
    await expect(card.locator('.post-card__byline')).toContainText('min read');
    await expect(card.locator('.cover-badge')).toBeVisible();
    expect(await card.locator('.post-card__tags li').count()).toBeLessThanOrEqual(2);
  }
});

test('floating writing header exposes topics, More menu, search, and theme toggle', async ({
  page,
}) => {
  await page.goto('/blog/');
  await expect(page.locator('.site-header')).toHaveCount(0);
  const header = page.locator('[data-writing-header]');
  await expect(header).toBeVisible();
  expect(await header.evaluate((node) => getComputedStyle(node).position)).toBe('sticky');

  const returnLink = header.getByRole('link', { name: 'Return to portfolio' });
  await expect(returnLink).toBeVisible();
  await expect(returnLink).toHaveAttribute('href', '/');

  const topics = header.getByRole('navigation', { name: 'Writing topics' });
  await expect(topics.getByRole('link', { name: 'All' })).toHaveAttribute('aria-current', 'page');
  await expect(topics.getByRole('link', { name: 'DevOps' })).toBeVisible();
  await expect(topics.getByRole('link', { name: 'Systems' })).toBeVisible();
  await expect(topics.getByRole('link', { name: 'Networking' })).toBeVisible();

  const moreSummary = topics.locator('summary', { hasText: 'More' });
  await moreSummary.click();
  await expect(topics.getByRole('link', { name: 'ML Systems' })).toBeVisible();
  await expect(topics.getByRole('link', { name: 'Project Stories' })).toBeVisible();
  await expect(topics.getByRole('link', { name: 'TCP Field Notes' })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(topics.locator('[data-pub-more]')).not.toHaveAttribute('open', '');
  await expect(moreSummary).toBeFocused();

  await expect(header.getByRole('link', { name: 'From RISC-V to MiniOS' })).toHaveAttribute(
    'href',
    '/blog/rv32i/',
  );

  await header.locator('[data-pub-search]').click();
  const dialog = page.locator('.command-search');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');

  const themeToggle = header.locator('.pub-theme');
  await themeToggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await themeToggle.click();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'light');

  await page.evaluate(() => scrollTo(0, 300));
  await expect(header).toHaveClass(/is-scrolled/);

  await returnLink.click();
  await expect(page).toHaveURL('/');
});
