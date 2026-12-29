import { expect, test } from '@playwright/test';

test('home sections follow recruiter priority', async ({ page }) => {
  await page.goto('/');
  const headings = await page
    .locator('main h2')
    .evaluateAll((els) => els.map((el) => el.textContent?.trim()));
  expect(headings).toEqual([
    'Selected work',
    'Honors & certificates',
    'Engineering & teaching',
    'From shell to CPU',
    'Engineering notes',
    'Interactive playground',
    'GitHub activity',
    'Get in touch',
  ]);
  await expect(page.getByRole('link', { name: /View projects/ })).toHaveAttribute(
    'href',
    '/projects/',
  );
  await expect(page.getByRole('link', { name: /Download CV/ })).toHaveAttribute(
    'href',
    '/resume/master-cv.pdf',
  );
});
