import { describe, expect, it } from 'vitest';
import {
  matchesBlogQuery,
  sortBlogItems,
  type BlogDiscoveryItem,
} from '../../src/lib/blog-discovery';

const posts: BlogDiscoveryItem[] = [
  {
    id: 'gitops',
    title: 'From Terraform to GitOps',
    description: 'Kubernetes delivery pipeline',
    category: 'devops',
    tags: ['Terraform', 'Kubernetes'],
    published: 2,
    readingMinutes: 8,
  },
  {
    id: 'shell',
    title: 'Building a Unix Shell',
    description: 'Processes and file descriptors',
    category: 'systems-programming',
    tags: ['C', 'Linux'],
    published: 1,
    readingMinutes: 5,
  },
  {
    id: 'scheduling',
    title: 'Schedule tasks in MiniOS',
    description: 'Round-robin and preemptive ticks',
    category: 'systems-programming',
    tags: ['RISC-V', 'MiniOS'],
    published: 4,
    readingMinutes: 7,
    courseOrder: 9,
  },
  {
    id: 'datapath',
    title: 'Single-cycle datapath',
    description: 'RV32I instruction execution',
    category: 'systems-programming',
    tags: ['RISC-V', 'RV32I'],
    published: 3,
    readingMinutes: 17,
    courseOrder: 1,
  },
];

describe('blog discovery', () => {
  it('matches every normalized query token across searchable fields including RISC-V variants', () => {
    expect(matchesBlogQuery(posts[0]!, 'kubernetes DEVOPS')).toBe(true);
    expect(matchesBlogQuery(posts[0]!, 'kubernetes shell')).toBe(false);
    for (const q of ['riscv', 'risc-v', 'RISC\u2011V', 'risc v', 'RV32I']) {
      expect(matchesBlogQuery(posts[2]!, q), q).toBe(true);
      expect(matchesBlogQuery(posts[3]!, q), q).toBe(true);
    }
  });

  it('returns a sorted copy for every supported order including lab order', () => {
    expect(sortBlogItems(posts, 'newest').map(({ id }) => id)).toEqual([
      'scheduling',
      'datapath',
      'gitops',
      'shell',
    ]);
    expect(sortBlogItems(posts, 'oldest').map(({ id }) => id)).toEqual([
      'shell',
      'gitops',
      'datapath',
      'scheduling',
    ]);
    expect(sortBlogItems(posts, 'shortest').map(({ id }) => id)).toEqual([
      'shell',
      'scheduling',
      'gitops',
      'datapath',
    ]);
    expect(sortBlogItems(posts, 'longest').map(({ id }) => id)).toEqual([
      'datapath',
      'gitops',
      'scheduling',
      'shell',
    ]);
    expect(sortBlogItems(posts, 'course').map(({ id }) => id)).toEqual([
      'datapath',
      'scheduling',
      'gitops',
      'shell',
    ]);
    expect(posts.map(({ id }) => id)).toEqual(['gitops', 'shell', 'scheduling', 'datapath']);
  });
});
