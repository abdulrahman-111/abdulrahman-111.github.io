# Portfolio goals and assessment

See the [latest refinement checklist](refinements.md) for the current release. The measurements below describe earlier builds.

## December 13, 2026 · Implementation review

| Phase | Delivered | How to check |
| --- | --- | --- |
| 1. Visual identity | Mobile type, spacing, header and animated system layers | [Phone view](screenshots/mobile.webp). At 390 × 844 the award starts at 701 px and the first project title at 907 px. Pause the animation or enable reduced motion. |
| 2. Hiring | [Recruiter overview](https://abdulrahman-111.github.io/recruiters/) | Follow a specialization to evidence, save contact details or print one A4 page. |
| 3. Infrastructure | [Kubernetes lab](screenshots/cluster.webp) and delivery pipeline | At 90 requests/s take one node offline. The surviving worker serves 60 and drops 30. Restore it, then compare routing strategies. |
| 4. Architecture | [Map explorer](screenshots/explorer.webp) on all 11 case studies | Select a node, inspect its neighbors, pan, zoom and reset. Text summaries, SVG and draw.io downloads remain available. |
| 5. Writing | Ten articles including the miniOS journal and Warsha Hub search notes | Check the scheduling arithmetic against the CPU lab. The miniOS work remains ongoing. |
| 6. Machine learning | [Nearest-neighbor lab](screenshots/neighbors.webp) | Move the query point, then change the vote threshold. The matrix summarizes 12 separate synthetic examples. |
| 7. GitHub | [Evidence guide](repository-guide.md) and [activity refresh](activity.md) | Review the allowlist and fallback cache. Only eligible public releases appear. |
| 8. Regression testing | Two theme snapshots, mobile accessibility, interaction tests, internal links and budgets | Run the [quality checks](../README.md#quality-checks). |
| 9. Personal history | [Journey](https://abdulrahman-111.github.io/journey/) covering teaching, IEEE, the hackathon and engineering roles | Original portrait and event photography remain pending. |
| 10. Assessment | Local benchmarks and an [opt-in study](https://abdulrahman-111.github.io/assessment/) | Real visitor timings, task completion and independent design ratings remain unverified. |

### Local measurements

One Lighthouse 12.8.2 mobile run per route on the compressed production build, using headless Chromium on Linux. No field data entered these results.

| Measure | Target | Home | Playground |
| --- | --- | --- | --- |
| Performance | ≥98 | 99 | 99 |
| Accessibility / best practices / SEO | 100 each | 100 / 100 / 100 | 100 / 100 / 100 |
| Largest contentful paint | <2 s | 1.74 s | 1.69 s |
| Cumulative layout shift | <0.05 | 0.0013 | 0 |
| External script transfer | <50 KB | 4,747 B | 9,112 B |

All 73 generated pages fit 320 and 1440 px with a single main landmark and primary heading. The build scan found zero broken internal destinations. Its separate gzip check covers inline executable scripts and directly referenced script files. Lighthouse also measures scripts fetched through imports. Browser tests cover five new pages in both themes at 320 px and compare the model plot against Linux reference images. Automated checks cover only part of accessibility.

### Remaining field checks

Invite first-time visitors to use the study on their own phones or laptops. Record device context separately with permission. Participants can skip tasks, download a JSON report and clear their session. The site never uploads reports. Count skips in the completion rate and review tasks taking over 60 seconds. Report sample size and device mix alongside the 75th percentile INP (target below 200 ms). Exclude missing timings from the percentile and disclose how many are missing. A small usability study cannot establish site-wide field performance. Record independent design scores against the 9.7/10 goal. Leave both outcomes open until measured.

## Earlier baseline and release notes

Baseline from the December 12 review of ac6c0ca, measured at 390 × 844. Check each target against the production build. Design scores in the review were subjective and are not performance measurements.

| Priority | Visitor goal | Baseline | Acceptance criterion | Result |
| --- | --- | --- | --- | --- |
| P0 | Find proof of work | First project title at 2,499 px, award heading at 5,676 px | Project title before 1,400 px and award link within 844 px | 896 px and 701 px respectively |
| P0 | Browse quickly | Home 10,774 px, first article at 1,402 px | Home under 5,400 px and first article before 844 px | 4,551 px and 695 px respectively |
| P0 | Share a lab | URL stays on previous lab | Switch, reload and Back restore selection | Pass · direct URL, reload, Back and legacy links |
| P0 | Evaluate projects | 11 case studies | Ownership, evidence, limitations and reproduction guidance | 11 reviewed · public source limits flagged for TaxiFlow and miniOS |
| P1 | Explore engineering | Three homepage simulations | Dedicated playground with recovery, scheduling comparison, CLI and AI | Five labs · simulated rollback, three schedulers, terminal, recommendations and text scoring |
| P1 | Assess background | Long About page | Separate timeline and published work only | Seven roles and a publication privacy check |
| P1 | Recognize the author | Generic headline | Named hero, original system illustration, reduced motion and cached activity | Three linked system layers, pause control and dated GitHub snapshot |
| P2 | Navigate efficiently | Seven header links | Keyboard search, persistent theme, reading progress, mobile contents | Header search, light/dark switch, linked headings and disclosure navigation |
| P2 | Verify credentials | 16 images and three downloads | Search and filter credentials, preview three PDFs | 16 previews, search by issuer or skill, domain filter, three PDFs |
| P2 | Maintain the site | Setup notes | Authoring, architecture, performance, deployment and troubleshooting guides | README, authoring guide, media records and activity notes |

Performance targets are Lighthouse performance ≥95, accessibility and SEO 100, LCP under 2.5 s, CLS under 0.1, field INP under 200 ms and initial compressed JavaScript under 75 KB. Record lab conditions separately from field data. Recheck after changes to fonts, images, navigation or interactive features.

## How to repeat the assessment

Run the production build and browser suite from the README. The mobile budget test in `tests/e2e/roadmap.spec.ts` checks the award, first project and homepage length at 390 × 844. Positions are measured from the top of the document after fonts settle. The original award was a separate section. Its replacement is a direct link in the achievement strip. The first project category on the gallery moved from 969 px to 483 px.

On December 12 all 61 generated HTML pages fit at 320 and 1440 CSS pixels with one main landmark and one primary heading each. A separate mobile light-mode check covered the homepage, galleries, experience, credentials, résumé, About, playground, CityFix and the GitOps article.

## Evidence still needed

- Field INP needs real visitor data. No visitor tracking was added.
- Publish project benchmarks only after recording the test inputs, hardware, commands and outputs. The FIFA and attendance results are attributed to their repositories.
- A portrait, event photography and exact details of the judging session require original material. The hackathon story uses the team’s repository, a local capture and the documented first-place result.
- The portfolio repository contains a README guide for other projects. Changes to external repositories are tracked separately from this site.

## December 12 verification

The mobile Lighthouse 12 audit used system Chromium against the static production build served on localhost. The first run scored 97 for performance. A cold run exposed a layout shift of 0.332 when the mobile menu initialized. After initializing the menu inline and preloading the heading and body fonts, the next cold run scored **98 performance, 100 accessibility, 100 best practices and 100 SEO**, with LCP 2.3 seconds, CLS 0 and total blocking time 0 ms. These are single-run lab results. The homepage's inline scripts, including JSON metadata and search data, total 7,347 bytes when individually gzipped.

The local suite passed 44 unit and 90 browser tests. Recheck the score with Lighthouse mobile whenever the header, hero, font files or initial scripts change. Inspect individual runs for layout shifts even if the overall score is high.

## December 13 refinement

- Keep unpublished work private. The public timeline retains the Nile University position. The former listing returns 404. Check the generated HTML, search index, sitemap, feeds, downloads and documentation screenshots before each release.
- Give readers a way to inspect each project. All 11 diagrams have expandable explanations. CityFix includes a local simulation recording. The shell article links to a case study with a replay of actual shell output. See [capture notes](project-media.md).
- Make the playground easier to explore. Select a pipeline stage to inspect its outcome. In the terminal, try a suggested command and press the up arrow to recall it.
- Review all eight articles. Five needed technical edits, including file descriptors, short writes, Git commands and permission handling.
- Check mobile navigation and reading order. All 60 pages fit at 320 and 1440 CSS pixels with one main landmark and one primary heading. Ten representative light-mode routes passed automated WCAG A and AA checks at 390 px.

### Field assessment

Invite a hiring manager, a systems engineer and a student to try three tasks without coaching. Ask each person to find the award and describe the team contribution, recover a failed release and find the relevant résumé. Record the first click, time to completion and any point of confusion. Aim for each task to take under a minute. Leave this assessment open until people have actually tried it.

### Production build measurements

On December 13, a cold mobile Lighthouse run against the local static build scored **98 performance, 100 accessibility, 100 best practices and 100 SEO**. Largest contentful paint took 2.26 seconds, cumulative layout shift was below 0.001 and total blocking time was 0 ms. The homepage had 7,108 bytes of inline scripts, including JSON, when individually gzipped. These results meet the lab budgets. Visitor INP and the human assessment remain open.

### Architecture review

All 11 case studies now include a labeled diagram, compact phone layout, text connections, an SVG preview and editable draw.io source. The [diagram guide](project-media.md#editable-architecture-diagrams) connects each view to its evidence. The combined file decoded as 11 separate mxGraph models with 57 connected edges. At 320 and 1440 pixels the 60 HTML pages passed the width and landmark checks.

For the field assessment, add a fourth task. Ask a reader to trace the path from a Jenkins image tag to a running workload, then find and download the editable diagram. Record whether they can explain which service reconciles the release.

### Playground assessment · December 13

[Previous layout](screenshots/playground-before.webp) · [New pipeline](screenshots/playground.webp) · [Phone layout](screenshots/playground-mobile.webp) · [Light theme](screenshots/playground-light.webp)

1. Choose a lab. The old labels wrapped across rows. Five icon buttons keep the full choice visible at 320 px, with concise labels on phones.
2. Run a release. Previously the stage names looked like six independent boxes. Connected icons now show the order, and each stage has a text status. The inspector works before and after a run.
3. Inject a test failure, then switch to a health failure. Changing scenarios clears the previous run. A health failure offers rollback and returns keyboard focus to the run button after recovery.
4. Inspect the [CPU schedule](screenshots/playground-cpu.webp). A proportional strip shows the whole run. The time slices below it can be scrolled with arrow keys. This fixes the focus issue found in the first mobile accessibility check.
5. Compare [peer scores](screenshots/playground-peers.webp), recall a [terminal](screenshots/playground-terminal.webp) draft and try [sentiment scoring](screenshots/playground-text.webp) with negation. The last example shows a limitation of simple word counting.

| Cold mobile lab measurement | Target | Homepage | Playground |
| --- | --- | --- | --- |
| Lighthouse performance | ≥95 | 98 | 99 |
| Accessibility, best practices, SEO | 100 each | 100 each | 100 each |
| Largest contentful paint | <2.5 s | 2.25 s | 2.10 s |
| Cumulative layout shift | <0.1 | 0 | 0 |
| Total blocking time | Diagnostic | 0 ms | 0 ms |
| Compressed scripts including inline data | <75 KB | 7,108 bytes | 10,155 bytes |

These are individual Lighthouse runs against the local static build. Script sizes sum individually gzipped script elements and their referenced files. The automated results meet the lab budgets. A subjective design score still needs a human review. Field INP requires real visits, and the usability tasks above still need participants. No tracking was added.

The final local suite passed 44 unit tests and 100 browser tests. Separate 320 px accessibility checks covered all five labs in light and dark mode.

### Finding evidence through search

The site index now covers individual résumés, credentials, project diagrams, the hackathon result and the five labs. Search accepts both “résumé” and “resume”. [Browser checks](../tests/e2e/assessment.spec.ts) exercise four paths at 390 × 844 and verify all 70 index entries. A passing check establishes that a route works. It cannot establish how quickly a first-time reader finds it.

| Task | Reproducible search | Observable outcome |
| --- | --- | --- |
| Find the award | hackathon | CityFix opens at the case study with the first-place result |
| Recover a release | rollback | A failed health check offers rollback and a confirmation |
| Find a role-specific PDF | devops resume | The cloud résumé and download link are in view |
| Explain the deployment path | jenkins architecture | The diagram names Argo CD and its editable file downloads |

The check caught duplicate architecture anchors on four projects. Each diagram now owns its fragment, with a separate link to the written explanation. A separate check covers a credential concealed by an earlier search filter.

After adding the expanded index, another local mobile Lighthouse run measured 97 performance on the homepage and 99 in the playground. Both scored 100 on accessibility, best practices and SEO, with layout shift below 0.001 and no blocking time. Largest contentful paint took 2.33 s and 1.96 s respectively. Compressed script totals were 8,929 and 11,976 bytes.
