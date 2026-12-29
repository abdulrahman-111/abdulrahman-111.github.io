import { expect, test } from '@playwright/test';

const pages = [
  ['/', 'Abdelrahman Gomaa Hassaan'],
  ['/about/', 'Abdelrahman Gomaa Hassaan'],
  ['/certifications/', 'Honors & certificates'],
  ['/resume/', 'CV and résumés'],
] as const;

for (const [path, heading] of pages) {
  test(`${path} exposes recruiter content and metadata`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://abdulrahman-111.github.io${path}`,
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      'https://abdulrahman-111.github.io/social-card.webp',
    );
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
    await expect(page.locator('body')).not.toContainText(/\+20\s*11\d+/);
  });
}

test('homepage uses simple narrative sections and preserves primary message', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Abdelrahman Gomaa Hassaan',
    }),
  ).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Explore by interest' })).toBeVisible();
  await expect(page.getByText('Selected work', { exact: true })).toBeVisible();
  await expect(
    page.locator('.home-section > .eyebrow').filter({ hasText: /^Writing$/ }),
  ).toBeVisible();
  await expect(page.getByText('Contact', { exact: true })).toBeVisible();
  await expect(page.locator('.hero__console')).toHaveCount(0);
  await expect(page.locator('.status-strip')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Get in touch' })).toBeVisible();
  await expect(page.locator('[data-reveal]').first()).toHaveClass(/is-revealed/);
});

test('certification page exposes all redacted previews and domain groups', async ({ page }) => {
  await page.goto('/certifications/');
  await expect(page.locator('body')).not.toContainText('Invalid Date');
  await expect(page.locator('img[src^="/certificates/"]')).toHaveCount(16);
  for (const group of [
    'Professional',
    'ML/AI',
    'Cloud and DevOps',
    'Programming and systems',
    'Networking',
    'Language',
  ]) {
    await expect(page.getByRole('heading', { name: group, exact: true })).toBeVisible();
  }
});

test('resume page links to both labeled PDF downloads', async ({ page }) => {
  await page.goto('/resume/');
  await expect(page.getByRole('link', { name: /Download ML\/AI résumé/i })).toHaveAttribute(
    'href',
    '/resume/ml-ai-resume.pdf',
  );
  await expect(
    page.getByRole('link', { name: /Download DevOps and Cloud résumé/i }),
  ).toHaveAttribute('href', '/resume/devops-cloud-resume.pdf');
});

test('RSS, robots, and 404 assets are available', async ({ request }) => {
  const rss = await request.get('/rss.xml');
  expect(rss.ok()).toBeTruthy();
  expect(await rss.text()).toContain('<rss');
  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBeTruthy();
  expect(await robots.text()).toContain(
    'Sitemap: https://abdulrahman-111.github.io/sitemap-index.xml',
  );
  const missing = await request.get('/definitely-missing/');
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain('Page not found.');
});

test('about combines overview, focus, experience, journey, skills and contact', async ({
  page,
}) => {
  await page.goto('/about/');
  await expect(page.locator('main h1')).toHaveCount(1);
  const headings = await page
    .locator('main h1, main h2')
    .evaluateAll((els) => els.map((el) => el.textContent?.trim()));
  const expected = [
    'Abdelrahman Gomaa Hassaan',
    'DevOps & Cloud',
    'ML & AI',
    'Systems',
    'Experience',
    'My journey',
    'Skills',
    'Profiles and contact',
  ];
  let lastIndex = -1;
  for (const heading of expected) {
    const idx = headings.indexOf(heading);
    expect(idx, `missing heading "${heading}" in ${JSON.stringify(headings)}`).toBeGreaterThan(
      lastIndex,
    );
    lastIndex = idx;
  }
});

test('recruiters and experience redirect to about keeping the hash', async ({ page }) => {
  await page.goto('/recruiters/');
  await page.waitForURL('**/about/');
  await page.goto('/recruiters/#ai');
  await page.waitForURL('**/about/#ai');
  await page.goto('/experience/');
  await page.waitForURL('**/about/#experience');
  await page.goto('/experience/#role-2');
  await page.waitForURL('**/about/#role-2');
});

test('about prints a one-page recruiter summary', async ({ page }) => {
  await page.goto('/about/');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#journey')).toBeHidden();
  await expect(page.locator('#skills')).toBeHidden();
  await expect(page.locator('.local-nav')).toBeHidden();
  const pdf = await page.pdf({ format: 'A4' });
  const pages = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) ?? [];
  expect(pages.length).toBe(1);
});

test('copy email reports success', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/about/');
  await page.getByRole('button', { name: 'Copy email' }).click();
  await expect(page.locator('#copy-status')).toContainText('Email copied.');
});
