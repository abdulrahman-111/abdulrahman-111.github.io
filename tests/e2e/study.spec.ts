import { expect, test } from '@playwright/test';
const course = '/blog/rv32i/';
test('practice feedback, review links and verified work survive navigation independently', async ({
  page,
}) => {
  await page.goto(course);
  await page.locator('.practice-link').nth(3).click();
  await expect(page.locator('#question')).toContainText('bubble');
  await page.locator('.answers button').first().click();
  await expect(page.locator('[data-reply]')).toContainText('Decode');
  await page.goto(course);
  await expect(page.locator('[data-count]')).toContainText('0 of 10');
  await expect(page.locator('[data-resume]')).toContainText('Hazards');
  await page.locator('[data-reviews] a').click();
  await page.locator('.answers button').nth(1).click();
  await expect(page.locator('[data-reply]')).toContainText('Correct.');
  await expect(page.locator('[data-verified]')).not.toBeChecked();
  await page.locator('[data-verified]').check();
  await page.goBack();
  await expect(page.locator('[data-reviews] a')).toHaveCount(0);
  await expect(page.locator('[data-count]')).toContainText('1 of 10');
  await expect(page.locator('#lesson-4 input')).toBeChecked();
  await expect(page.locator('[data-resume]')).toContainText('Datapath');
});
test('recorded signals distinguish a stall from an invalid result', async ({ page }) => {
  await page.goto(course + '#trace-6');
  const bits = page.locator('[data-bit]');
  await expect(bits).toHaveText(['1', '0', '0', '0', '0', '1']);
  await page.locator('#edge').fill('13');
  await expect(page.locator('[data-wb]')).toContainText('0x00000063');
  await expect(page.locator('[data-event]')).toContainText('99');
  await expect(bits).toHaveText(['0', '1', '1', '1', '1', '1']);
});
test('compare both logs and distinguish arithmetic, ordering and IRQ failures', async ({
  page,
}) => {
  await page.goto(course + '#evidence');
  const panel = page.locator('[data-runs]');
  await expect(panel.locator('[data-pass=true]')).toHaveCount(3);
  await panel.getByText('Load QEMU').click();
  await expect(panel.locator('.results')).toContainText('379 − 378 = 1');
  await panel.getByText('Try a faulty run').click();
  await expect(panel.locator('[data-pass=false]')).toContainText('Ordering');
  await panel.getByLabel('Sequence errors').fill('0');
  await panel.getByLabel('Queued').fill('5');
  await expect(panel.locator('[data-pass=false]')).toContainText('Occupancy');
  await panel.getByLabel('Queued').fill('1');
  await panel.getByLabel('Worker A IRQs').fill('492');
  await expect(panel.locator('[data-pass=false]')).toContainText('Fairness');
  await panel.getByLabel('Queued').fill('');
  await expect(panel.locator('.results')).toContainText('Enter whole counts');
});
test('practice still works without browser storage', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('Storage disabled');
      },
    }),
  );
  await page.goto(course);
  await expect(page.locator('[data-count]')).toContainText('Storage unavailable');
  await page.locator('.practice-link').last().click();
  await page.locator('.answers button').nth(1).click();
  await expect(page.locator('[data-reply]')).toContainText('Correct.');
});
test('practice solutions and original evidence stay available without scripts', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4321' + course);
  await page.locator('.practice-link').first().click();
  await page.waitForURL('**/rv32i-01-single-cycle-datapath/#practice');
  await page.evaluate(() => document.fonts.ready);
  const solution = page.getByText('Show the solution');
  await expect(solution).toBeInViewport();
  await solution.press('Enter');
  await expect(page.locator('[data-paper] details')).toHaveAttribute('open', '');
  await expect(page.locator('#practice')).toContainText('Row 5 starts');
  await context.close();
});
