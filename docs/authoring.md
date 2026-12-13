# Authoring and maintenance

## Projects

Add a Markdown or MDX file under `src/content/projects/`. Its filename becomes the project URL slug. The schema in `src/lib/content-schemas.ts` is authoritative: `title`, `summary`, `domain`, positive integer `rank`, `featured`, `period`, nonempty `tags`, `collaborative`, and `contribution` are required. A collaborative project needs at least one contribution. Domains are `Cloud and DevOps`, `Web applications`, `Machine learning`, and `Systems programming`. Optional fields include `status` (`Ongoing` or `Completed`), `repoUrl`, `demoUrl`, and `image` (a URL).

Use rank and featured status deliberately; explain personal ownership separately from team work. State what was built, how it works, how to inspect or reproduce it, and what remains unverified. Attribute reported metrics to their source and give their evaluation context. Link relevant writing and labs when they add context. Avoid presenting mock data, illustrations, or component captures as a live deployment.

### Project case study template

```md
---
title: Example project
summary: One sentence describing the problem and result.
domain: Systems programming
rank: 12
featured: false
period: '2026'
tags:
  - C
repoUrl: https://github.com/example/project
collaborative: false
contribution:
  - Implemented the command parser and execution loop.
---

## Problem and context

Describe the user or engineering problem and the project's scope.

## My contribution

Explain ownership; distinguish team work where relevant.

## Design and tradeoffs

Describe the workflow, decisions, and their costs.

## Verification and limitations

Link evidence and identify what was tested, reported, simulated, or still unverified.

## Reproduce and explore

Link setup instructions, related writing, and an appropriate lab. State prerequisites and any unavailable source or services.
```

Replace the example with supported facts; omit an optional URL if it does not exist. Do not imply a benchmark or deployment from a screenshot alone.

## Articles

Add a `.md` or `.mdx` file under `src/content/blog/`. Supply `title`, `description`, `published`, at least one tag, `category`, and `draft`; `updated`, `image`, `sourceUrl`, and `featured` are optional. Categories are `devops`, `ml-systems`, `systems-programming`, and `project-stories`. Dates are parsed by the content schema. Use descriptive headings and links; mark unfinished work as draft and verify claims before publication.

## Assets and data

- Project media records live in `src/data/project-media.json`; files live under `public/projects/`. Supply meaningful alt text, dimensions, a truthful caption and kind, and a thumbnail where available. Record source revision, capture method, and limitations in [project-media.md](project-media.md). Prefer optimized WebP captures and retain the original aspect ratio.
- Site identity, experience, education, and résumé records live in `src/data/site.ts`; credential metadata lives in `src/data/certifications.json`. Do not publish private identifiers or unredacted certificates.
- The complete résumé source is `docs/resume/master-cv.tex`. With `pdflatex` installed, run `python scripts/build-resumes.py` to regenerate the PDFs in `public/resume/`. `scripts/build-certificate-previews.mjs` uses an explicit allowlist of redacted source previews; it does not publish source PDFs.
- Homepage and mobile documentation screenshots belong at `docs/screenshots/home.webp` and `docs/screenshots/mobile.webp`. Keep them representative of the current design.

## Before publishing

Run the checks in the [README](../README.md#quality-checks), inspect changed pages at desktop and mobile widths, and test keyboard operation and reduced motion for interactive changes. Confirm links, asset paths, captions, and factual scope. Check [roadmap.md](roadmap.md) for performance targets and [activity.md](activity.md) for activity-data maintenance. Performance scores depend on test conditions; record measurements rather than assuming the targets were met.

## Writing a repository README

Start with the smallest example a reader can actually run. For example, the [CityCycle evidence notes](https://github.com/abdulrahman-111/cityFix/blob/main/docs/evidence.md) pair a specific claim with a test path. A reader can look up what happens when two collectors claim one pickup.

Use these headings where they help. Omit sections that have nothing to show.

- **What works today** — show the interaction, an authentic capture and the tested revision.
- **Run locally** — list runtime versions, install steps, a sample input and expected output. Mark optional hardware or hosted services explicitly.
- **How it works** — trace that input through modules. Link the relevant code and explain one decision that materially affected the result.
- **Check it** — include a test command, its expected behavior and one failure case.
- **Limits** — identify sample data, missing artifacts and the next check. For model results include the dataset, split, metric and baseline.

## Design and interaction

Change semantic tokens in `src/styles/tokens.css` for both palettes. Space Grotesk is for headings, Inter for body copy and JetBrains Mono for technical metadata. The fonts ship with the site. The header offers the opposite theme, stores the choice locally and reads it before the first paint. Default dark mode also works when storage is blocked.

Use the keyboard to open search with Ctrl or Command + K. Check arrow keys, Enter, Escape and return focus. Test navigation in a fresh session with reduced motion. The opening sequence should run once in a normal session and stay hidden for reduced motion. The homepage circuit pauses outside the viewport.

The homepage shortlist is curated in `src/pages/index.astro`. The gallery sorts within engineering areas. Check each lab URL after switching, refreshing and going back. Only add a paper after publication, with a public publisher link. Keep unpublished work out of the repository, including PDFs, metadata and screenshots.
