/* global fetch, AbortSignal */
import process from 'node:process';
import console from 'node:console';
import { URL } from 'node:url';
import { readFile, writeFile } from 'node:fs/promises';

// This runs on the build runner only. Never include the token in the generated data.
const path = new URL('../src/data/activity.json', import.meta.url);
const user = 'abdulrahman-111';
const repository = 'abdulrahman-111.github.io';
const headers = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'portfolio-activity-build',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};
const get = async (endpoint) => {
  const response = await fetch(`https://api.github.com${endpoint}`, {
    headers,
    signal: AbortSignal.timeout(7000),
  });
  if (!response.ok) throw new Error(`GitHub API returned ${response.status} for ${endpoint}`);
  return response.json();
};

try {
  const [profile, repos, events, runs] = await Promise.all([
    get(`/users/${user}`),
    get(`/users/${user}/repos?sort=pushed&per_page=100&type=owner`),
    get(`/users/${user}/events/public?per_page=100`),
    get(`/repos/${user}/${repository}/actions/workflows/deploy.yml/runs?status=success&per_page=1`),
  ]);
  // Never syndicate unreviewed repository names or free-form commit messages.
  const featured = new Set([
    repository,
    'DarSak',
    'cityFix',
    'Road-to-my-own-shell',
    'Smart-Attendance-System',
    'Warsha_hub',
    'NHA-4-147',
  ]);
  let recentCommit = null;
  for (const repo of repos
    .filter((item) => featured.has(item.name) && !item.fork && !item.archived)
    .slice(0, 5)) {
    try {
      const commits = await get(
        `/repos/${user}/${encodeURIComponent(repo.name)}/commits?per_page=1`,
      );
      if (commits[0]) {
        recentCommit = {
          repository: repo.name,
          message: `View commit ${commits[0].sha.slice(0, 7)}`,
          url: commits[0].html_url,
          date: commits[0].commit.committer.date,
        };
        break;
      }
    } catch (error) {
      console.warn(`Could not read commits in ${repo.name}: ${error.message}`);
    }
  }
  const run = runs.workflow_runs[0];
  const data = {
    updatedAt: new Date().toISOString(),
    publicRepos: profile.public_repos,
    recentCommit,
    lastDeployment: run ? { date: run.updated_at, url: run.html_url } : null,
    events: events.map((event) => ({ date: event.created_at.slice(0, 10), type: event.type })),
  };
  await writeFile(path, `${JSON.stringify(data, null, 2)}\n`);
  console.log('Updated public GitHub activity cache.');
} catch (error) {
  console.warn(`Activity refresh failed; keeping the previous cache: ${error.message}`);
  // A checked-in empty cache supports local builds and first-run failures.
  await readFile(path);
}
