import { expect, test } from '@playwright/test';

const projects = [
  'warsha-hub',
  'virtual-meetings-system',
  'taxiflow',
  'smart-attendance-system',
  'rv32i-minios',
  'rv32i-cpu',
  'road-to-my-own-shell',
  'fifa-career-mode-ai-assistant',
  'end-to-end-devops-pipeline',
  'darsak',
  'customer-complaint-analyzer',
  'cityfix',
];

test('project architecture downloads contain valid diagrams', async ({ page, request }) => {
  const checkXml = async (path: string, type: 'svg' | 'drawio', pages = 1) => {
    const response = await request.get(path);
    expect(response.ok(), path).toBeTruthy();
    const result = await page.evaluate(
      (xml) => {
        const doc = new DOMParser().parseFromString(xml, 'application/xml');
        const diagrams = [...doc.querySelectorAll('diagram')];
        return {
          valid: !doc.querySelector('parsererror'),
          root: doc.documentElement.localName,
          title: !!doc.querySelector('svg > title')?.textContent?.trim(),
          description: !!doc.querySelector('svg > desc')?.textContent?.trim(),
          pages: diagrams.length,
          edgesValid: diagrams.every((diagram) => {
            const vertices = new Set(
              [...diagram.querySelectorAll('mxCell[vertex="1"]')].map((cell) =>
                cell.getAttribute('id'),
              ),
            );
            const edges = [...diagram.querySelectorAll('mxCell[edge="1"]')];
            return (
              edges.length > 0 &&
              edges.every(
                (edge) =>
                  vertices.has(edge.getAttribute('source')) &&
                  vertices.has(edge.getAttribute('target')),
              )
            );
          }),
        };
      },
      await response.text(),
    );
    expect(result.valid, path).toBe(true);
    if (type === 'svg') {
      expect(result.root, path).toBe('svg');
      expect(result.title && result.description, path).toBe(true);
    } else {
      expect(result.root, path).toBe('mxfile');
      expect(result.pages, path).toBe(pages);
      expect(result.edgesValid, path).toBe(true);
    }
  };

  for (const slug of projects) {
    await page.goto(`/projects/${slug}/`);
    for (const extension of ['svg', 'drawio'] as const) {
      const path = `/architecture/${slug}.${extension}`;
      await expect(page.locator(`a[href="${path}"]`)).toBeVisible();
      await checkXml(path, extension);
    }
  }
  await page.goto('/projects/');
  await expect(page.locator('a[download][href="/architecture/portfolio.drawio"]')).toBeVisible();
  await checkXml('/architecture/portfolio.drawio', 'drawio', 12);
});
