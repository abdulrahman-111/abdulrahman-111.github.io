import { matchesTechnicalQuery } from './search';

export type BlogSort = 'newest' | 'oldest' | 'shortest' | 'longest' | 'course';

export interface BlogDiscoveryItem {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  published: number;
  readingMinutes: number;
  courseOrder?: number | undefined;
}

export function matchesBlogQuery(item: BlogDiscoveryItem, query: string): boolean {
  if (!query.trim()) return true;
  const searchable = [item.title, item.description, item.category, ...item.tags].join(' ');
  return matchesTechnicalQuery(searchable, query);
}

export function sortBlogItems<T extends BlogDiscoveryItem>(items: T[], sort: BlogSort): T[] {
  if (sort === 'course') {
    return [...items].sort((left, right) => {
      const a = left.courseOrder ?? Number.POSITIVE_INFINITY;
      const b = right.courseOrder ?? Number.POSITIVE_INFINITY;
      if (a !== b) return a - b;
      return right.published - left.published || left.id.localeCompare(right.id);
    });
  }
  const direction = sort === 'oldest' || sort === 'shortest' ? 1 : -1;
  const field = sort === 'newest' || sort === 'oldest' ? 'published' : 'readingMinutes';
  return [...items].sort((left, right) => {
    const difference = (left[field] - right[field]) * direction;
    return difference || left.id.localeCompare(right.id);
  });
}
