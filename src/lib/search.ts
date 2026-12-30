/**
 * Shared technical search normalization, narrow alias matching, and canonical
 * deduplication across global search, blog discovery, project discovery, and
 * credential filtering.
 */

const DASH_CLASS = '[\\s\\u2010\\u2011\\u2012\\u2013\\u2014\\u2212_-]';

const RISCV_RE = new RegExp(`\\brisc${DASH_CLASS}*v\\b`, 'g');
const MINIOS_RE = new RegExp(`\\bmini${DASH_CLASS}*os\\b`, 'g');
const RV32I_RE = new RegExp(`\\brv${DASH_CLASS}*32i\\b`, 'g');
const SOC_PHRASE_RE = new RegExp(
  `\\bsystem${DASH_CLASS}+on${DASH_CLASS}+(?:a${DASH_CLASS}+)?chip\\b`,
  'g',
);

export function normalizeSearchText(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLocaleLowerCase('en-US')
    .replace(/\bc\+\+/g, 'cpp')
    .replace(/\bc#/g, 'csharp')
    .replace(RISCV_RE, 'riscv')
    .replace(MINIOS_RE, 'minios')
    .replace(RV32I_RE, 'rv32i')
    .replace(SOC_PHRASE_RE, 'soc')
    .replace(/[./_\-\u2010\u2011\u2012\u2013\u2014\u2212]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const TOKEN_ALIASES: Record<string, readonly string[]> = {
  riscv: ['riscv', 'rv32i'],
  rv32i: ['rv32i', 'riscv'],
  minios: ['minios'],
  soc: ['soc'],
};

export function expandQueryAliases(tokens: string[]): string[][] {
  return tokens.map((token) => {
    const aliases = TOKEN_ALIASES[token];
    return aliases ? [...aliases] : [token];
  });
}

export function tokenizeSearchQuery(query: string): string[] {
  const normalized = normalizeSearchText(query);
  if (!normalized) return [];
  return normalized.split(/\s+/).filter(Boolean);
}

export function matchesTechnicalQuery(searchableText: string, query: string): boolean {
  const tokens = tokenizeSearchQuery(query);
  if (tokens.length === 0) return true;
  const normalizedTarget = normalizeSearchText(searchableText);
  const groups = expandQueryAliases(tokens);
  return groups.every((aliases) => aliases.some((alias) => normalizedTarget.includes(alias)));
}

export function scoreSearchMatch(
  normalizedTitle: string,
  normalizedQuery: string,
  tokens: string[],
): number {
  if (!normalizedQuery || tokens.length === 0) return 0;
  let score = 0;
  if (normalizedTitle === normalizedQuery) score += 100;
  else if (normalizedTitle.startsWith(normalizedQuery)) score += 60;
  else if (normalizedTitle.includes(normalizedQuery)) score += 40;

  const groups = expandQueryAliases(tokens);
  for (const aliases of groups) {
    if (aliases.some((alias) => normalizedTitle.includes(alias))) score += 10;
  }
  return score;
}

export interface SearchableEntry {
  title: string;
  detail: string;
  href: string;
  keywords?: string;
}

/**
 * Deduplicate entries that share an exact canonical href while merging their
 * searchable keywords. Distinct fragments (#architecture, #honors) and query
 * parameters (?lab=...) remain separate entries.
 */
export function deduplicateSearchEntries<T extends SearchableEntry>(entries: T[]): T[] {
  const byHref = new Map<string, T>();
  const result: T[] = [];
  for (const entry of entries) {
    const existing = byHref.get(entry.href);
    if (!existing) {
      const copy = { ...entry };
      byHref.set(entry.href, copy);
      result.push(copy);
    } else {
      const merged = [existing.keywords, entry.title, entry.detail, entry.keywords]
        .filter(Boolean)
        .join(' ');
      existing.keywords = merged;
    }
  }
  return result;
}
