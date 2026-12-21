import { existsSync } from 'node:fs';

export function articleCover(id: string) {
  const base = '/blog/covers/' + id;
  return existsSync('public' + base + '.jpg')
    ? {
        image: base + '.jpg',
        srcset: base + '-320.webp 320w, ' + base + '-640.webp 640w, ' + base + '.jpg 1200w',
      }
    : { image: '/social-card.webp', srcset: undefined };
}
