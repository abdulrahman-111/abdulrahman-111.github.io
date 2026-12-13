import { readFileSync } from 'node:fs';
import process from 'node:process';
import console from 'node:console';

for (const route of ['home', 'playground']) {
  const { categories, audits } = JSON.parse(
    readFileSync(process.argv[2] + '/' + route + '.json', 'utf8'),
  );
  const scores = Object.fromEntries(
    Object.entries(categories).map(([key, value]) => [key, value.score * 100]),
  );
  const lcp = audits['largest-contentful-paint'].numericValue;
  const cls = audits['cumulative-layout-shift'].numericValue;
  const scriptBytes = audits['network-requests'].details.items
    .filter((i) => i.resourceType === 'Script')
    .reduce((total, i) => total + i.transferSize, 0);
  console.log(route, { ...scores, lcp, cls, scriptBytes });
  if (!(
    scores.performance >= 98 &&
    scores.accessibility === 100 &&
    scores['best-practices'] === 100 &&
    scores.seo === 100 &&
    lcp < 2000 &&
    cls < 0.05 &&
    scriptBytes < 50000
  ))
    process.exitCode = 1;
}
