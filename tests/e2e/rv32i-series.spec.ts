import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('RV32I series links every lab, full-size circuit and chapter in reading order', async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/blog/rv32i/');
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  const downloads = await page
    .locator('#lab .files a[download]')
    .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href')?.split('/').pop()));
  expect(downloads.sort()).toEqual(['integration.hex', 'registers.json', 'trace.csv']);
  await expect(page.locator('.gallery a[data-image-viewer]')).toHaveCount(33);
  const gallery = await page
    .locator('.gallery a[data-image-viewer]')
    .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href')));
  const diagrams = new Set<string>();
  const chapters = await page
    .locator('.chapter')
    .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href')!));
  expect(chapters).toHaveLength(10);
  expect(
    await page
      .locator('#map a[data-lesson]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
  ).toEqual(chapters);
  await expect(page.locator('#resources a[href^="/projects/"]')).toHaveCount(2);
  await expect(page.locator('#resources a[href^="/course/"][href$=".pdf"]')).toHaveCount(4);
  const feed = await (await request.get('/rss.xml')).text();
  for (const [i, href] of chapters.entries()) {
    expect(href).toBe(
      [
        '/blog/rv32i-01-single-cycle-datapath/',
        '/blog/rv32i-02-single-cycle-memory/',
        '/blog/rv32i-03-pipeline-registers/',
        '/blog/rv32i-04-hazards-and-debugging/',
        '/blog/rv32i-05-verilog/',
        '/blog/rv32i-06-soc/',
        '/blog/rv32i-07-boot/',
        '/blog/rv32i-08-traps/',
        '/blog/scheduling-toward-a-minios/',
        '/blog/rv32i-10-system-tests/',
      ][i],
    );
    expect(feed).toContain(href);
    await page.goto(href);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), href).toBe(320);
    await expect(page.locator('.cpu-series [aria-current]')).toHaveAttribute('href', href);
    const links = await page
      .locator('.article-prose figure a[data-image-viewer]')
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href')!));
    for (const link of links) if (link.startsWith('/blog/rv32i/assets/')) diagrams.add(link);
    expect(links.length).toBeGreaterThan(0);
    if (i < 4)
      await expect(page.locator('video[controls][poster]')).toHaveAttribute('preload', 'none');
    if (i < 4) await expect(page.locator('.article-prose a[href$=".md"]')).toHaveCount(0);
  }
  expect([...diagrams].sort()).toEqual(gallery.sort());
});

test('the CPU guide and a chapter pass automated accessibility checks', async ({ page }) => {
  for (const href of ['/blog/rv32i/', '/blog/rv32i-01-single-cycle-datapath/']) {
    await page.goto(href);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations, href).toEqual([]);
  }
});

test('readers can open the series without visiting a chapter', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  for (const route of [
    '/',
    '/blog/',
    '/blog/category/systems-programming/',
    '/blog/tag/rv32i-in-logisim/',
    '/projects/rv32i-minios/',
  ]) {
    await page.goto(route);
    await page.locator('main a[href="/blog/rv32i/"]').first().click({ timeout: 5000 });
    await expect(page).toHaveURL('/blog/rv32i/');
    await expect(page.locator('.chapter')).toHaveCount(10);
  }
});

test('course replays the trace, saves completed labs and links readings back to wiring steps', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/blog/');
  await page.locator('.course').click();
  const trace = page.locator('[data-trace]');
  await expect(trace.locator('.stages b')).toHaveText(['0x10', '0x0c', '0x08', '0x04', '0x00']);
  await expect(trace.locator('.stages small')).toHaveText([
    'LW x4',
    'SW x3',
    'ADD x3',
    'ADDI x2',
    'ADDI x1',
  ]);
  await trace.getByText('Load stall', { exact: true }).click();
  await expect(trace.locator('output')).toHaveText('Edge 6 / 30');
  await trace.getByRole('button', { name: /Next/ }).click();
  await expect(trace.locator('.stages b')).toHaveText(['0x18', '0x14', '—', '0x10', '0x0c']);
  await trace.locator('.targets').getByText('Redirect', { exact: true }).click();
  await trace.locator('input').press('ArrowRight');
  await expect(trace.locator('.stages b')).toHaveText(['0x20', '—', '—', '0x18', '0x14']);
  await trace.locator('input').press('End');
  await expect(trace.getByRole('button', { name: /Next/ })).toBeDisabled();
  await page.locator('.lessons input').first().check();
  await page.reload();
  await expect(page.locator('[data-count]')).toContainText('1 of 10');
  await page.locator('.chapter').nth(1).click();
  await page.getByRole('link', { name: /Open lab 2/ }).click();
  await expect(page.locator('#lesson-2 > details')).toHaveAttribute('open', '');
});

test('architecture animation can be stepped, replayed and paused with reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/blog/rv32i/');
  const walk = page.locator('system-walk');
  const play = walk.locator('[data-play]');
  await expect(play).toHaveText('Play');
  for (const name of [
    'Decode',
    'Execute',
    'Memory',
    'Writeback',
    'Timer interrupt',
    'Schedule',
    'Resume',
  ]) {
    await walk.locator('[data-next]').click();
    await expect(walk.locator('.frame:visible strong')).toHaveText(name);
  }
  await expect(walk.locator('b')).toHaveText('Task B');
  await play.click();
  await expect(walk.locator('b')).toHaveText('Task A');
  await expect(walk).toHaveAttribute('data-frame', '1');
  await play.click();
  await expect(play).toHaveText('Play');
  await page.goto('/projects/rv32i-cpu/');
  await expect(walk.locator('.states span')).toHaveCount(5);
  await page.goto('/projects/rv32i-minios/');
  await expect(walk.locator('.states span')).toHaveCount(8);
});
test('the teaching tool previews each lesson screen and opens its full image', async ({ page }) => {
  await page.goto('/');
  const tool = page.locator('#riscvisualizer');
  for (const name of ['gpio', 'tasks', 'pipeline']) {
    await tool.locator('[data-shot="' + name + '"]').click();
    await expect(tool.locator('.tool-demo > a')).toHaveAttribute(
      'href',
      '/course/' + name + '.webp',
    );
    await expect(tool.locator('.tool-demo img')).toHaveAttribute(
      'src',
      '/course/' + name + '.webp',
    );
  }
});

test('course has a single section navigation', async ({ page }) => {
  await page.goto('/blog/rv32i/');
  const localNav = page.locator('nav.local-nav');
  await expect(localNav).toHaveCount(1);
  const labels = await localNav.locator('a').allTextContents();
  expect(labels.map((s) => s.trim())).toEqual([
    'Start',
    'Course map',
    'Labs',
    'Checkpoints',
    'Resources',
  ]);
  await expect(page.locator('nav[aria-label="Course resources"]')).toHaveCount(0);
  await expect(page.locator('nav[aria-label="Jump to an article"]')).toHaveCount(0);
});

test('labs are grouped by phase with checkpoints in place', async ({ page }) => {
  await page.goto('/blog/rv32i/');
  const order = await page.evaluate(() => {
    const ids = [
      'phase-cpu',
      'lesson-1',
      'lesson-5',
      'comparison',
      'trace',
      'phase-soc',
      'lesson-6',
      'lesson-7',
      'phase-minios',
      'lesson-8',
      'lesson-10',
      'final',
      'evidence',
    ];
    return ids.map((id) => {
      const el = document.getElementById(id);
      return { id, exists: Boolean(el), el };
    });
  });
  for (const item of order) expect(item.exists, `missing #${item.id}`).toBe(true);
  const inOrder = await page.evaluate(() => {
    const ids = [
      'phase-cpu',
      'lesson-1',
      'lesson-5',
      'comparison',
      'trace',
      'phase-soc',
      'lesson-6',
      'lesson-7',
      'phase-minios',
      'lesson-8',
      'lesson-10',
      'final',
      'evidence',
    ];
    const els = ids.map((id) => document.getElementById(id)!);
    return els.every(
      (el, i) =>
        i === 0 ||
        Boolean(els[i - 1]!.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING),
    );
  });
  expect(inOrder).toBe(true);
});

test('fresh visitor sees start state', async ({ page }) => {
  await page.goto('/blog/rv32i/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator('[data-resume]')).toContainText('Start · 01 Datapath →');
  await expect(page.locator('#map a.verified')).toHaveCount(0);
});

test('verifying a lab updates hero progress and course map', async ({ page }) => {
  await page.goto('/blog/rv32i/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.locator('#lesson-1 input').check();
  await expect(page.locator('[data-count]')).toContainText('1 of 10');
  await expect(page.locator('#map a[data-lesson]').first()).toHaveClass(/verified/);
});

test('every legacy course anchor still resolves', async ({ page }) => {
  await page.goto('/blog/rv32i/');
  const anchors = [
    'map',
    'start',
    'parts',
    'comparison',
    'trace',
    'final',
    'evidence',
    'resources',
    'lab',
    'sc',
    'pipe',
    ...Array.from({ length: 10 }, (_, i) => `lesson-${i + 1}`),
  ];
  for (const id of anchors) {
    await expect(page.locator(`#${id}`), `missing #${id}`).toHaveCount(1);
  }
});
