import { expect, test } from '@playwright/test';

test('project search combines with areas and survives reload, back, and reset', async ({
  page,
}) => {
  await page.goto('/projects/');
  const search = page.getByRole('searchbox', { name: 'Find a project' });
  await search.fill('Docker');
  await expect(page.locator('[data-project-item]:visible')).toHaveCount(2);
  await expect(page).toHaveURL(/q=Docker/);
  await page
    .getByRole('navigation', { name: 'Project areas' })
    .getByRole('link', { name: /Cloud and DevOps/ })
    .click();
  await expect(page).toHaveURL(/#cloud-and-devops$/);
  await page.reload();
  await expect(search).toHaveValue('Docker');
  await expect(page.locator('[data-project-item]:visible')).toHaveCount(2);
  await page
    .getByRole('navigation', { name: 'Project areas' })
    .getByRole('link', { name: /Web applications/ })
    .click();
  await expect(page.locator('[data-project-count]')).toHaveText('0 projects in Web applications');
  await expect(
    page.getByRole('heading', { name: 'No projects match these filters.' }),
  ).toBeVisible();
  await page.goBack();
  await expect(page.locator('[data-project-item]:visible')).toHaveCount(2);
  await page.getByRole('button', { name: 'Reset filters' }).click();
  await expect(page.locator('[data-project-item]:visible')).toHaveCount(12);
  await expect(search).toBeFocused();
  await expect(page).toHaveURL(/\/projects\/$/);
});

test('project areas and all case studies remain available without JavaScript', async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4321/projects/');
  await expect(page.locator('[data-project-item]:visible')).toHaveCount(12);
  await expect(page.locator('[data-featured-row]')).toBeVisible();
  await expect(page.getByRole('searchbox')).toHaveCount(0);
  await page
    .getByRole('navigation', { name: 'Project areas' })
    .getByRole('link', { name: /Systems programming/ })
    .click();
  await page
    .getByRole('heading', { name: 'C7 computer and MiniOS', exact: true })
    .getByRole('link')
    .click();
  await expect(page.locator('.project-hero__meta')).toContainText('Completed');
  await context.close();
});

test('featured row shows featured projects and hides while filtering', async ({ page }) => {
  await page.goto('/projects/');
  const featured = page.locator('[data-featured-row]');
  await expect(featured).toBeVisible();
  const count = await featured.locator('.project-card').count();
  expect(count).toBeGreaterThan(0);
  expect(count).toBeLessThanOrEqual(3);
  const search = page.getByRole('searchbox', { name: 'Find a project' });
  await search.fill('Docker');
  await expect(featured).toBeHidden();
  await page.getByRole('button', { name: 'Reset filters' }).click();
  await expect(featured).toBeVisible();
});

test('compact cards show at most three tags and ownership meta', async ({ page }) => {
  await page.goto('/projects/');
  const cards = page.locator('#project-results .project-card');
  await expect(cards).toHaveCount(12);
  for (const card of await cards.all()) {
    expect(await card.locator('.tag-list li').count()).toBeLessThanOrEqual(3);
    await expect(card.locator('.meta')).toContainText(/Solo|Collaborative/);
    await expect(card.locator('.project-card__preview')).toHaveCount(0);
  }
});

test('unpublished work is absent from navigation and search', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('a[href*="/research/"]')).toHaveCount(0);
  expect(await page.content()).not.toMatch(/manuscript|submitted paper|\/research\//i);
  expect((await request.get('/research/')).status()).toBe(404);
});

test('case-study contents and breadcrumbs keep readers oriented', async ({ page }) => {
  await page.goto('/projects/darsak/');
  await page
    .getByRole('navigation', { name: 'On this page' })
    .getByRole('link', { name: 'Engineering decisions' })
    .click();
  const heading = page.getByRole('heading', { name: 'Engineering decisions' });
  await expect(heading).toBeInViewport();
  const headingBox = await heading.boundingBox();
  const headerBox = await page.locator('.site-header').boundingBox();
  expect(headingBox!.y).toBeGreaterThanOrEqual(headerBox!.height);
  await page
    .getByRole('navigation', { name: 'Breadcrumb' })
    .getByRole('link', { name: 'Web applications' })
    .click();
  await expect(page).toHaveURL(/\/projects\/#web-applications$/);
  await expect(page.locator('[data-project-item]:visible')).toHaveCount(2);
});

test('mobile navigation closes on outside interaction and focus leaving the menu', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Menu', exact: true });
  await menu.click();
  await page.getByRole('complementary', { name: 'Explore my systems' }).click();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await menu.click();
  await page.locator('.hero__actions a').first().focus();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
});

for (const width of [320, 1024, 1220, 1440]) {
  test('About includes the journey in one primary destination at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 568 });
    const nav = page.locator('#primary-navigation');
    const label = 'About';
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    if (width < 1024) await page.getByRole('button', { name: 'Menu' }).click();
    const link = nav.getByRole('link', { name: label, exact: true });
    await expect(link).toBeInViewport({ ratio: 1 });
    await expect(nav.locator('a').last()).toBeInViewport({ ratio: 1 });
    if (width >= 1024)
      expect(
        await page.locator('header.site-header').evaluate((el) => el.clientHeight),
      ).toBeLessThan(90);
    await link.click();
    await expect(page).toHaveURL('/' + label.toLowerCase() + '/');
    if (width < 1024) await page.getByRole('button', { name: 'Menu' }).click();
    await expect(link).toHaveAttribute('aria-current', 'page');
    await expect(nav.locator('a[href="/journey/"]')).toHaveCount(0);
    await expect(page.locator('#journey')).toContainText('From CPU to MiniOS');
  });
}
test('old journey links lead to the timeline on About', async ({ page }) => {
  await page.goto('/journey/');
  await expect(page).toHaveURL(/about\/#journey$/);
  await expect(page.locator('#journey-title')).toBeInViewport();
});

test('primary navigation lists six destinations in order', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const labels = await page
    .getByRole('navigation', { name: 'Primary navigation' })
    .getByRole('link')
    .allTextContents();
  expect(labels.map((s) => s.trim())).toEqual([
    'About',
    'Projects',
    'Writing',
    'Credentials',
    'Playground',
    'Résumé',
  ]);
});

test('footer page list mirrors the primary navigation', async ({ page }) => {
  await page.goto('/');
  const navHrefs = await page
    .getByRole('navigation', { name: 'Primary navigation' })
    .getByRole('link')
    .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
  const footerHrefs = await page
    .locator('.footer-pages a')
    .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
  expect(footerHrefs).toEqual([...navHrefs, '/rss.xml']);
});
