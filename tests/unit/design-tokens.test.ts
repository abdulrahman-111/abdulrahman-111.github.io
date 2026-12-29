import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();

const requiredTokens = [
  '--color-award',
  '--color-media-bg',
  '--color-diagram-bg',
  '--text-xs',
  '--text-sm',
  '--text-base',
  '--text-lg',
  '--text-xl',
  '--text-2xl',
  '--text-3xl',
  '--text-4xl',
  '--radius-sm',
  '--radius-md',
  '--radius-lg',
  '--shadow-1',
  '--section-gap',
];

const lightThemeTokens = ['--color-award', '--color-media-bg', '--color-diagram-bg'];

// Widened task-by-task until Task 10 checks all src/pages/** and src/components/**.
const hexCheckFiles = [
  'src/components/SectionHeader.astro',
  'src/components/RedirectPage.astro',
  'src/components/Activity.astro',
  'src/components/CpuSeries.astro',
  'src/components/SystemsStatus.astro',
  'src/components/ContactCta.astro',
  'src/pages/about.astro',
  'src/pages/index.astro',
  'src/components/ProjectCard.astro',
  'src/components/ProjectDiscovery.astro',
  'src/components/ArchitectureMap.astro',
  'src/components/ArchitectureDiagram.astro',
  'src/components/SystemWalk.astro',
  'src/components/TagList.astro',
  'src/components/PostCard.astro',
  'src/components/BlogControls.astro',
  'src/components/TableOfContents.astro',
  'src/components/AuthorCard.astro',
  'src/components/StudyCheck.astro',
  'src/layouts/ArticleLayout.astro',
  'src/components/PipelineTrace.astro',
  'src/components/EvidenceLab.astro',
  'src/pages/blog/rv32i.astro',
  'src/pages/blog/index.astro',
  'src/pages/blog/category/[category].astro',
  'src/pages/blog/tag/[tag].astro',
  'src/pages/projects/index.astro',
  'src/pages/projects/[slug].astro',
  'src/styles/components.css',
];

describe('identity design tokens', () => {
  it('defines every identity token in dark and light themes', () => {
    const css = readFileSync(join(root, 'src/styles/tokens.css'), 'utf8');
    const lightStart = css.indexOf("[data-theme='light']");
    expect(lightStart).toBeGreaterThan(-1);

    const darkBlock = css.slice(0, lightStart);
    const lightBlock = css.slice(lightStart);

    for (const token of requiredTokens) {
      expect(darkBlock, `missing ${token} in :root`).toContain(`${token}:`);
    }
    for (const token of lightThemeTokens) {
      expect(lightBlock, `missing ${token} in [data-theme='light']`).toContain(`${token}:`);
    }
  });

  it('keeps page and component styles free of hex colours', () => {
    const offenders: string[] = [];

    for (const rel of hexCheckFiles) {
      const content = readFileSync(join(root, rel), 'utf8');
      const blocks = rel.endsWith('.css')
        ? [content]
        : Array.from(content.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi), (m) => m[1] ?? '');

      for (const block of blocks) {
        const matches = block.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
        for (const match of matches) {
          offenders.push(`${rel}: ${match}`);
        }
      }
    }

    expect(offenders).toEqual([]);
  });
});
