import { expect, test } from '@playwright/test';

test('article exposes navigation, source, author, copy, and edit utilities', async ({ page }) => {
  await page.goto('/blog/my-simple-guide-to-git-and-github/');
  await expect(page.getByRole('link', { name: 'Back to all articles' })).toHaveAttribute(
    'href',
    '/blog/',
  );
  await expect(page.getByRole('link', { name: 'Originally published on Medium' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copy article link' })).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Written by Abdelrahman Gomaa Hassaan' }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'Edit this article on GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/abdulrahman-111/abdulrahman-111.github.io/edit/main/src/content/blog/my-simple-guide-to-git-and-github.mdx',
  );
  await expect(page.getByRole('navigation', { name: 'Article pagination' })).toBeVisible();
});

test('table-of-contents links leave their target below the sticky header', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/blog/from-terraform-to-gitops/');

  const tocLink = page.getByRole('navigation', { name: 'On this page' }).getByRole('link').nth(5);
  const targetSelector = await tocLink.getAttribute('href');
  expect(targetSelector).toMatch(/^#[a-z0-9-]+$/);
  await tocLink.click();

  await expect(page).toHaveURL(new RegExp(`${targetSelector}$`));
  await expect
    .poll(async () => {
      const [headerBox, targetBox, spacing] = await Promise.all([
        page.locator('[data-writing-header]').boundingBox(),
        page.locator(targetSelector!).boundingBox(),
        page.evaluate(() =>
          Number.parseFloat(
            getComputedStyle(document.documentElement).getPropertyValue('--space-3'),
          ),
        ),
      ]);
      if (!headerBox || !targetBox) return false;
      return targetBox.y >= headerBox.y + headerBox.height + spacing - 1;
    })
    .toBe(true);
});

test('copy-link control reports clipboard success and writes the canonical article URL', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (value: string) => {
          document.documentElement.dataset.copiedValue = value;
        },
      },
    });
  });

  await page.goto('/blog/');
  const button = page.getByRole('button', { name: 'Copy article link' }).first();
  await expect(button).toBeVisible();
  await expect(button.locator('xpath=..')).toHaveAttribute(
    'data-value',
    'https://abdulrahman-111.github.io/blog/rv32i-05-verilog/',
  );
  await button.click();
  await expect(page.locator('html')).toHaveAttribute(
    'data-copied-value',
    'https://abdulrahman-111.github.io/blog/rv32i-05-verilog/',
  );
  await expect(button).toContainText('Copied');
  await expect(page.locator('[data-copy-status]').first()).toHaveText('Article link copied.');
  await page.waitForTimeout(2100);
  await expect(button).toHaveText('Copy link');
  await expect(page.locator('[data-copy-status]').first()).toHaveText('');
});

for (const fallbackFailure of ['returns false', 'throws'] as const) {
  test(`copy-link reports failure when the fallback ${fallbackFailure}`, async ({ page }) => {
    await page.addInitScript((failure) => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async () => Promise.reject(new Error('clipboard denied')) },
      });
      document.execCommand = () => {
        if (failure === 'throws') throw new Error('fallback denied');
        return false;
      };
    }, fallbackFailure);

    await page.goto('/blog/');
    const button = page.getByRole('button', { name: 'Copy article link' }).first();
    await button.click();

    await expect(page.locator('[data-copy-status]').first()).toHaveText(
      'Unable to copy article link.',
    );
    await expect(button).toHaveText('Copy link');
  });
}

test('course article shows series badge and ordered end matter', async ({ page }) => {
  await page.goto('/blog/rv32i-03-pipeline-registers/');
  await expect(page.locator('[data-series-badge]')).toContainText(
    'From RISC-V to MiniOS · Lab 3 of 10',
  );
  const order = await page.evaluate(() => {
    const els = [
      document.querySelector('#practice'),
      document.querySelector('nav[aria-label="Article pagination"]'),
      document.querySelector('.article-related'),
      document.querySelector('.article-footer'),
    ];
    return els.map((el, i) => {
      if (!el) return { i, exists: false, afterPrev: false };
      if (i === 0) return { i, exists: true, afterPrev: true };
      const prev = els[i - 1];
      return {
        i,
        exists: true,
        afterPrev: Boolean(
          prev && prev.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING,
        ),
      };
    });
  });
  for (const item of order) {
    expect(item.exists).toBe(true);
    expect(item.afterPrev).toBe(true);
  }
  expect(await page.locator('.article-related .post-card').count()).toBeLessThanOrEqual(3);
});

test('mobile article shows collapsible contents', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/blog/from-terraform-to-gitops/');
  const mobileToc = page.locator('details[data-mobile-toc]');
  await expect(mobileToc).toBeVisible();
  await expect(mobileToc.locator('summary')).toHaveText('On this page');
});

test('article pages hide the social rail', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/blog/from-terraform-to-gitops/');
  await expect(page.locator('.side-rail')).toHaveCount(0);
});
