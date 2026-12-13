import { expect, test } from '@playwright/test';

for (const theme of ['dark', 'light'] as const) {
  test(`mobile lab controls switch visible panels without overflow in ${theme} theme`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/playground/');
    if (theme === 'light') await page.locator('[data-theme-toggle]').click();
    if (theme === 'light')
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    else await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'light');

    const labs = ['pipeline', 'peers', 'scheduler', 'terminal', 'ai'];
    for (const lab of labs) {
      const control = page.locator(`[data-lab-select="${lab}"]`);
      await control.click();
      await expect(control).toHaveAttribute('aria-pressed', 'true');
      for (const panel of labs) {
        const locator = page.locator(`[data-lab-panel="${panel}"]`);
        if (panel === lab) await expect(locator).toBeVisible();
        else await expect(locator).toBeHidden();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        320,
      );
    }
  });
}

test('terminal history restores an unfinished draft', async ({ page }) => {
  await page.goto('/playground/');
  await page.locator('[data-lab-select="terminal"]').click();
  const command = page.locator('#terminal-command');
  await command.fill('help');
  await command.press('Enter');
  await command.fill('projects');
  await command.press('Enter');
  await command.fill('unfinished draft');
  await command.press('ArrowUp');
  await expect(command).toHaveValue('projects');
  await command.press('ArrowUp');
  await expect(command).toHaveValue('help');
  await command.press('ArrowDown');
  await expect(command).toHaveValue('projects');
  await command.press('ArrowDown');
  await expect(command).toHaveValue('unfinished draft');
});

test('negative AI example is classified using its word counts', async ({ page }) => {
  await page.goto('/playground/');
  await page.locator('[data-lab-select="ai"]').click();
  await page.locator('[data-ai-example]').click();
  await expect(page.locator('#ai-text')).toHaveValue('The app is slow and difficult');
  await expect(page.locator('[data-ai-result]')).toHaveText(
    'Negative: 0 positive and 2 negative words.',
  );
  await expect(page.locator('[data-ai-positive]')).toHaveJSProperty('value', 0);
  await expect(page.locator('[data-ai-negative]')).toHaveJSProperty('value', 2);
});

test('inspect a blocked stage and switch failure scenarios without stale results', async ({
  page,
}) => {
  await page.goto('/playground/');
  await page.locator('[data-fail-tests]').check();
  await page.locator('[data-run-pipeline]').click();
  await page.locator('[data-pipeline-stages] button').nth(2).click();
  await expect(page.locator('[data-pipeline-detail]')).toContainText('blocked');
  await page.locator('[data-fail-health]').check();
  await expect(page.locator('[data-fail-tests]')).not.toBeChecked();
  await expect(page.locator('[data-pipeline-stages] [data-state]')).toHaveCount(0);
  await page.locator('[data-run-pipeline]').click();
  await page.locator('[data-rollback]').click();
  await expect(page.locator('[data-run-pipeline]')).toBeFocused();
  await expect(page.locator('[data-run-label]')).toContainText('Recovered');
});

test('CPU timeline can be scrolled with a keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/playground/?lab=scheduler');
  const timeline = page.getByRole('region', { name: 'CPU execution timeline' });
  await timeline.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => timeline.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  await expect(page.locator('[data-duration] i')).toHaveCount(9);
});
