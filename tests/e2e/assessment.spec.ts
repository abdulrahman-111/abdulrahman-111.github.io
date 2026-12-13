import { expect, test, type Page } from '@playwright/test';

async function find(page: Page, query: string) {
  await page.getByRole('button', { name: 'Search portfolio' }).click();
  await page.locator('#command-query').fill(query);
  await page.keyboard.press('Enter');
}

test('visitors can use search to complete the four roadmap tasks', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await find(page, 'hackathon');
  await expect(page).toHaveURL(/projects\/cityfix\/$/);
  await expect(page.locator('main')).toContainText('first place');
  await find(page, 'rollback');
  await page.locator('[data-fail-health]').check();
  await page.locator('[data-run-pipeline]').click();
  await page.locator('[data-rollback]').click();
  await expect(page.locator('[data-pipeline-status]')).toContainText('Rollback complete');
  await find(page, 'devops resume');
  const resume = page.locator('article:target');
  await expect(resume).toBeInViewport();
  await expect(resume.locator('[download]')).toHaveAttribute(
    'href',
    '/resume/devops-cloud-resume.pdf',
  );
  await find(page, 'jenkins architecture');
  await expect(page.locator('#architecture')).toBeInViewport();
  await expect(page.locator('#architecture')).toContainText('Argo CD');
  const download = page.waitForEvent('download');
  await page.locator('#architecture [download]').click();
  expect((await download).suggestedFilename()).toBe('end-to-end-devops-pipeline.drawio');
});

test('search reveals a certificate even when a local filter has hidden it', async ({ page }) => {
  await page.goto('/certifications/');
  await page.locator('#credential-search').fill('NVIDIA');
  await find(page, 'AWS Certified Cloud');
  await expect(page.locator('article:target')).toBeInViewport();
  await expect(page.locator('article:target')).toContainText('AWS Certified Cloud Practitioner');
});

test('keyboard users can return from a search result to edit the query', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Control+k');
  const box = page.locator('#command-query');
  await box.fill('resume');
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('.command-search__results a').first()).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(box).toBeFocused();
  await box.fill('unknown destination');
  await expect(page.locator('.command-search__count')).toContainText('No matches');
});

test('all indexed destinations exist and fragment links resolve once', async ({
  page,
  request,
}) => {
  await page.goto('/');
  const entries = await page
    .locator('#command-data')
    .evaluate((el) => JSON.parse(el.textContent!) as { href: string }[]);
  const pages = new Map<string, string>();
  for (const { href } of entries) {
    const { pathname, hash } = new URL(href, page.url());
    if (!pages.has(pathname)) {
      const response = await request.get(pathname);
      expect(response.status(), pathname).toBe(200);
      pages.set(pathname, await response.text());
    }
    if (hash) {
      const count = await page.evaluate(
        ({ markup, id }) =>
          [...new DOMParser().parseFromString(markup, 'text/html').querySelectorAll('[id]')].filter(
            (el) => el.id === id,
          ).length,
        { markup: pages.get(pathname)!, id: hash.slice(1) },
      );
      expect(count, href).toBe(1);
    }
  }
});
