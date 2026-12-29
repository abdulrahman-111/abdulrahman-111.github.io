import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const approvedProjects = [
  {
    id: 'end-to-end-devops-pipeline',
    title: 'End-to-End DevOps Pipeline',
    rank: 1,
  },
  {
    id: 'smart-attendance-system',
    title: 'Smart Attendance System',
    rank: 2,
  },
  {
    id: 'fifa-career-mode-ai-assistant',
    title: 'FIFA Career Mode AI Assistant',
    rank: 3,
  },
  { id: 'warsha-hub', title: 'Warsha Hub', rank: 4 },
  { id: 'road-to-my-own-shell', title: 'Road to My Own Shell', rank: 5 },
  { id: 'darsak', title: 'DarSak', rank: 6 },
  { id: 'cityfix', title: 'CityFix / CityCycle', rank: 7 },
  { id: 'customer-complaint-analyzer', title: 'AI-Powered Customer Complaint Analyzer', rank: 8 },
  { id: 'taxiflow', title: 'TaxiFlow', rank: 9 },
  { id: 'rv32i-cpu', title: 'RV32I CPU in Logisim and Verilog', rank: 10 },
  { id: 'rv32i-minios', title: 'C7 computer and MiniOS', rank: 11 },
  { id: 'virtual-meetings-system', title: 'Virtual Meetings System', rank: 12 },
] as const;

const approvedArticles = [
  {
    id: 'rv32i-01-single-cycle-datapath',
    title:
      'From RISC-V to MiniOS, Part 1 — Wiring the single-cycle datapath from fetch to writeback',
    published: '2026-12-20',
    sourceUrl: undefined,
  },
  {
    id: 'rv32i-02-single-cycle-memory',
    title: 'From RISC-V to MiniOS, Part 2 — Memory, branches and jumps',
    published: '2026-12-20',
    sourceUrl: undefined,
  },
  {
    id: 'rv32i-03-pipeline-registers',
    title: 'From RISC-V to MiniOS, Part 3 — Building the five-stage pipeline',
    published: '2026-12-20',
    sourceUrl: undefined,
  },
  {
    id: 'rv32i-04-hazards-and-debugging',
    title: 'From RISC-V to MiniOS, Part 4 — Forwarding, stalls and branch recovery',
    published: '2026-12-20',
    sourceUrl: undefined,
  },
  {
    id: 'tcp-field-notes-01-two-clocks',
    title: 'How the same 100 MiB transfer measured 829 Mbit/s and 21.74 Gbit/s',
    published: '2026-12-20',
    sourceUrl: undefined,
  },
  {
    id: 'tcp-field-notes-02-loss-or-backpressure',
    title: 'When TCP stops moving, look at the ACKs',
    published: '2026-12-20',
    sourceUrl: undefined,
  },
  {
    id: 'tcp-field-notes-03-packet-identity',
    title: 'Following a packet when its address changes or it splits in two',
    published: '2026-12-20',
    sourceUrl: undefined,
  },
  {
    id: 'rv32i-05-verilog',
    title: 'From RISC-V to MiniOS, Part 5 — Verify the Verilog pipeline',
    published: '2026-12-28',
    sourceUrl: undefined,
  },
  {
    id: 'rv32i-06-soc',
    title: 'From RISC-V to MiniOS, Part 6 — Wire RAM, GPIO and UART into a SoC',
    published: '2026-12-28',
    sourceUrl: undefined,
  },
  {
    id: 'rv32i-07-boot',
    title: 'From RISC-V to MiniOS, Part 7 — Boot MiniOS from the reset vector',
    published: '2026-12-28',
    sourceUrl: undefined,
  },
  {
    id: 'rv32i-08-traps',
    title: 'From RISC-V to MiniOS, Part 8 — Take a timer interrupt and restore a task',
    published: '2026-12-28',
    sourceUrl: undefined,
  },
  {
    id: 'scheduling-toward-a-minios',
    title: 'From RISC-V to MiniOS, Part 9 — Schedule tasks and put the shell to sleep',
    published: '2026-12-28',
    sourceUrl: undefined,
  },
  {
    id: 'rv32i-10-system-tests',
    title: 'From RISC-V to MiniOS, Part 10 — Test the whole computer under load',
    published: '2026-12-28',
    sourceUrl: undefined,
  },
  {
    id: 'warsha-search-and-recommendations',
    title: 'Search and recommendations in Warsha Hub',
    published: '2026-12-13',
    sourceUrl: undefined,
  },
  {
    id: 'cityfix-solvethe17-hackathon-journey',
    title: 'From CityFix to First Place: Our SolveThe17 2.0 Journey',
    published: '2026-11-24',
    sourceUrl: undefined,
  },
  {
    id: 'from-terraform-to-gitops',
    title: 'From Terraform to GitOps: Building an End-to-End Kubernetes Delivery Pipeline',
    published: '2026-09-02',
    sourceUrl: undefined,
  },
  {
    id: 'designing-a-real-time-multi-model-smart-attendance-pipeline',
    title: 'Designing a Real-Time Multi-Model Smart Attendance Pipeline',
    published: '2026-09-01',
    sourceUrl: undefined,
  },
  {
    id: 'building-a-unix-shell-in-stages',
    title: 'Building a Unix Shell in Stages: Femto to Micro',
    published: '2026-08-31',
    sourceUrl: undefined,
  },
  {
    id: 'my-simple-guide-to-git-and-github',
    title: 'My Simple Guide to Git & GitHub: What I Learned While Figuring Things Out',
    published: '2025-12-04',
    sourceUrl:
      'https://medium.com/@agofficial/my-simple-guide-to-git-github-what-i-learned-while-figuring-things-out-899d02b985fc',
  },
  {
    id: 'my-journey-learning-bash-scripting',
    title: 'My Journey Learning Bash Scripting: From Zero to Command Creation',
    published: '2025-11-22',
    sourceUrl:
      'https://medium.com/@agofficial/my-journey-learning-bash-scripting-from-zero-to-command-creation-e2afd645db16',
  },
  {
    id: 'from-mycat-to-my-own-shell',
    title: 'From mycat to My Own Shell — a Comprehensive Story',
    published: '2025-08-29',
    sourceUrl:
      'https://medium.com/@agofficial/from-mycat-to-my-own-shell-a-comprehensive-story-3cc98de52957',
  },
  {
    id: 'my-first-linux-utility',
    title: 'My First Linux Utility: A Step Toward Building My Own Shell',
    published: '2025-08-24',
    sourceUrl:
      'https://medium.com/@agofficial/my-first-linux-utility-a-step-toward-building-my-own-shell-dc05b7b82872',
  },
] as const;

async function readCollectionFiles(directory: string) {
  try {
    return (await readdir(directory)).filter((file) => /\.mdx?$/.test(file)).sort();
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return [];
    }

    throw error;
  }
}

function readOpeningFrontmatter(source: string, file: string) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);

  if (!match?.[1]) {
    throw new Error(`${file} does not have a delimited opening frontmatter block.`);
  }

  return match[1];
}

function readScalar(frontmatter: string, key: string, file: string) {
  const match = frontmatter.match(new RegExp(`^${key}:\\s*(.+?)\\s*$`, 'm'));

  if (!match?.[1]) {
    throw new Error(`${file} is missing the ${key} frontmatter field.`);
  }

  const value = match[1];
  const hasMatchingQuotes =
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"));

  return hasMatchingQuotes ? value.slice(1, -1) : value;
}

function readBoolean(frontmatter: string, key: string, file: string) {
  const value = readScalar(frontmatter, key, file);

  if (value !== 'true' && value !== 'false') {
    throw new Error(`${file} has a non-boolean ${key} frontmatter field.`);
  }

  return value === 'true';
}

function readOptionalScalar(frontmatter: string, key: string, file: string) {
  return new RegExp(`^${key}:`, 'm').test(frontmatter)
    ? readScalar(frontmatter, key, file)
    : undefined;
}

describe('content inventory', () => {
  it('reads publication state only from the delimited opening frontmatter', () => {
    const source = `---
title: Example article
draft: true
---

This body example must not change publication state:

draft: false
`;
    const frontmatter = readOpeningFrontmatter(source, 'example.mdx');

    expect(readBoolean(frontmatter, 'draft', 'example.mdx')).toBe(true);
  });

  it('contains the exact approved IDs, project order, and publishable article titles', async () => {
    const contentRoot = join(process.cwd(), 'src/content');
    const projectsRoot = join(contentRoot, 'projects');
    const articlesRoot = join(contentRoot, 'blog');
    const projectFiles = await readCollectionFiles(projectsRoot);
    const articleFiles = await readCollectionFiles(articlesRoot);

    expect(projectFiles).toEqual(approvedProjects.map((project) => `${project.id}.mdx`).sort());
    expect(articleFiles).toEqual(approvedArticles.map((article) => `${article.id}.mdx`).sort());

    const projects = await Promise.all(
      approvedProjects.map(async ({ id }) => {
        const file = `${id}.mdx`;
        const source = await readFile(join(projectsRoot, file), 'utf8');
        const frontmatter = readOpeningFrontmatter(source, file);

        return {
          title: readScalar(frontmatter, 'title', file),
          rank: Number(readScalar(frontmatter, 'rank', file)),
        };
      }),
    );
    const articles = await Promise.all(
      approvedArticles.map(async ({ id }) => {
        const file = `${id}.mdx`;
        const source = await readFile(join(articlesRoot, file), 'utf8');
        const frontmatter = readOpeningFrontmatter(source, file);

        return {
          title: readScalar(frontmatter, 'title', file),
          published: readScalar(frontmatter, 'published', file),
          sourceUrl: readOptionalScalar(frontmatter, 'sourceUrl', file),
          draft: readBoolean(frontmatter, 'draft', file),
        };
      }),
    );

    expect(projects.sort((a, b) => a.rank - b.rank)).toEqual(
      approvedProjects.map(({ title, rank }) => ({ title, rank })),
    );
    expect(articles.map(({ title }) => title)).toEqual(approvedArticles.map(({ title }) => title));
    expect(articles.map(({ published }) => published)).toEqual(
      approvedArticles.map(({ published }) => published),
    );
    expect(articles.map(({ sourceUrl }) => sourceUrl)).toEqual(
      approvedArticles.map(({ sourceUrl }) => sourceUrl),
    );
    expect(articles.map(({ draft }) => draft)).toEqual(Array(approvedArticles.length).fill(false));
  });

  it('preserves the original code in imported Medium articles', async () => {
    const articlesRoot = join(process.cwd(), 'src/content/blog');
    const [gitGuide, bashJourney, shellStory, firstUtility] = await Promise.all([
      readFile(join(articlesRoot, 'my-simple-guide-to-git-and-github.mdx'), 'utf8'),
      readFile(join(articlesRoot, 'my-journey-learning-bash-scripting.mdx'), 'utf8'),
      readFile(join(articlesRoot, 'from-mycat-to-my-own-shell.mdx'), 'utf8'),
      readFile(join(articlesRoot, 'my-first-linux-utility.mdx'), 'utf8'),
    ]);

    expect(gitGuide).toContain('git commit -m "message');
    expect(gitGuide).toContain('git clone git@github.com:username/repo.gi');
    expect(bashJourney).toContain('useradd -md /home/$username $username');
    expect(bashJourney).toContain('source /home/abdo/linux_scripts/modules/func1');
    expect(shellStory).toContain(
      'write(1, buffer, strlen(buffer)); // <-- this is wrong for binary data',
    );
    expect(firstUtility).toContain('int fd = open("/home/abdo/Desktop/test.txt", O_RDONLY);');
  });
});
