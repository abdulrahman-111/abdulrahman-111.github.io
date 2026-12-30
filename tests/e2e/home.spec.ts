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
    'From a Unix shell to a RISC-V computer',
    'Engineering notes',
    'Interactive playground',
    'GitHub activity',
    'Get in touch',
  ]);
  await expect(page.getByRole('link', { name: /View projects/ })).toHaveAttribute(
    'href',
    '/projects/',
  );
  await expect(page.getByRole('link', { name: /Download full CV/ })).toHaveAttribute(
    'href',
    '/resume/master-cv.pdf',
  );
});
