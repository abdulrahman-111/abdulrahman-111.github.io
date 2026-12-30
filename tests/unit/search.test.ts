import { describe, expect, it } from 'vitest';
import {
  deduplicateSearchEntries,
  matchesTechnicalQuery,
  normalizeSearchText,
  scoreSearchMatch,
  tokenizeSearchQuery,
} from '../../src/lib/search';

describe('technical search normalization', () => {
  it('canonicalizes RISC-V, MiniOS, RV32I, and SoC variants without mangling riscVisualizer', () => {
    expect(normalizeSearchText('RISC-V')).toBe('riscv');
    expect(normalizeSearchText('RISC\u2011V')).toBe('riscv');
    expect(normalizeSearchText('RISC V')).toBe('riscv');
    expect(normalizeSearchText('riscv')).toBe('riscv');
    expect(normalizeSearchText('Mini OS')).toBe('minios');
    expect(normalizeSearchText('mini-os')).toBe('minios');
    expect(normalizeSearchText('System on Chip')).toBe('soc');
    expect(normalizeSearchText('system-on-a-chip')).toBe('soc');
    expect(normalizeSearchText('RV-32I')).toBe('rv32i');
    expect(normalizeSearchText('riscVisualizer')).toBe('riscvisualizer');
  });

  it('preserves meaningful punctuation for C++ and C#', () => {
    expect(normalizeSearchText('C++ systems')).toBe('cpp systems');
    expect(normalizeSearchText('C# tools')).toBe('csharp tools');
  });

  it('matches spelling variants consistently and keeps riscVisualizer distinct', () => {
    const course = 'From RISC-V to MiniOS — Computer Architecture & OS';
    for (const q of ['riscv', 'risc-v', 'RISC\u2011V', 'risc v', 'RV32I']) {
      expect(matchesTechnicalQuery(course, q), q).toBe(true);
    }
    expect(matchesTechnicalQuery(course, 'riscVisualizer')).toBe(false);
    expect(matchesTechnicalQuery('riscVisualizer open-source tool', 'riscvisualizer')).toBe(true);
    expect(matchesTechnicalQuery('C7 computer and MiniOS', 'mini os')).toBe(true);
    expect(matchesTechnicalQuery('Wire RAM, GPIO and UART into a SoC', 'system on chip')).toBe(
      true,
    );
  });

  it('deduplicates identical canonical hrefs while keeping distinct anchors and query params', () => {
    const entries = [
      { title: 'Credentials', detail: 'Page', href: '/certifications/' },
      {
        title: 'Credentials nav',
        detail: 'All certificates',
        href: '/certifications/',
        keywords: 'AWS',
      },
      { title: 'Honors', detail: 'Academic awards', href: '/certifications/#honors' },
      { title: 'Pipeline', detail: 'Lab', href: '/playground/?lab=pipeline#sandbox' },
      { title: 'Scheduler', detail: 'Lab', href: '/playground/?lab=scheduler#sandbox' },
    ];
    const deduped = deduplicateSearchEntries(entries);
    expect(deduped).toHaveLength(4);
    expect(deduped[0]!.keywords).toContain('AWS');
    expect(deduped.map((e) => e.href)).toEqual([
      '/certifications/',
      '/certifications/#honors',
      '/playground/?lab=pipeline#sandbox',
      '/playground/?lab=scheduler#sandbox',
    ]);
  });

  it('ranks exact and prefix title matches ahead of body matches', () => {
    const tokens = tokenizeSearchQuery('riscv');
    const exact = scoreSearchMatch('riscv', 'riscv', tokens);
    const prefix = scoreSearchMatch('riscv course', 'riscv', tokens);
    const bodyOnly = scoreSearchMatch('memory and devices', 'riscv', tokens);
    expect(exact).toBeGreaterThan(prefix);
    expect(prefix).toBeGreaterThan(bodyOnly);
  });
});
