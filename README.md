# Abdelrahman Gomaa Hassaan · Engineering portfolio

Abdelrahman Gomaa Hassaan’s portfolio and engineering blog, built with Astro, TypeScript, local Markdown/MDX, and project-owned CSS. It publishes static pages for projects, writing, experience, credentials, and interactive educational labs.

![Homepage](docs/screenshots/home.webp)
[Light mode](docs/screenshots/light.webp) · [Mobile layout](docs/screenshots/mobile.webp) · [Live site](https://abdulrahman-111.github.io/)

[Download the 12-page draw.io collection](https://abdulrahman-111.github.io/architecture/portfolio.drawio) or [inspect an individual diagram](https://abdulrahman-111.github.io/projects/end-to-end-devops-pipeline/#architecture). The [diagram guide](docs/project-media.md#editable-architecture-diagrams) explains the scope of each view and how to update it.

[Refinement checklist](docs/refinements.md) · [Honors preview](docs/screenshots/honors.webp) · [Implementation reviews](docs/repository-guide.md#review-an-implementation) · [Quality checks](#quality-checks)

## Explore the portfolio

- [Honors and certificates](https://abdulrahman-111.github.io/certifications/) covers my AWS certification, scholarship, academic honors, competition results and training records.
- [Projects](https://abdulrahman-111.github.io/projects/) includes twelve case studies and six earlier engineering projects.

- [Recruiter overview](https://abdulrahman-111.github.io/about/) groups evidence and PDFs by role. Print the page for a one-page A4 summary.
- [Journey](https://abdulrahman-111.github.io/about/#journey) traces my teaching, engineering work and IEEE responsibilities.
- [Kubernetes simulator](https://abdulrahman-111.github.io/playground/cluster/) shows how losing a worker affects throughput. [Nearest neighbors](https://abdulrahman-111.github.io/playground/models/) connects a classification rule to its errors on a synthetic dataset.
- [Repository guide](docs/repository-guide.md) links project claims to public documentation and tests.

## Run locally

Use Node.js 22.23 or newer and npm:

```sh
npm ci
npm run dev
```

Open the local URL printed by Astro. For a production preview, run `npm run build` followed by `npm run preview`. The deployed site is static; the labs run in the browser and do not operate the systems they illustrate.

## Architecture

```mermaid
flowchart LR
  Content["Markdown / MDX content"] --> Schema["Astro content schemas"]
  Data["Typed site data and media metadata"] --> Pages["Astro pages and components"]
  Schema --> Pages
  Assets["Public images, PDFs and fonts"] --> Pages
  Pages --> Build["Static Astro build"]
  Build --> PagesHost["GitHub Pages"]
  Pages --> Browser["Progressive browser interactions"]
```

`src/content/` contains projects and posts; `src/lib/content-schemas.ts` validates their frontmatter. `src/data/` holds site, credential, and media records. Pages compose reusable components and layouts; `public/` contains assets copied into the build. See [authoring](docs/authoring.md) for content and asset procedures, [project media provenance](docs/project-media.md) for capture details, [activity](docs/activity.md) for activity data, and the [roadmap](docs/roadmap.md) for goals and performance targets.

## Quality checks

```sh
npm run format:check
npm run lint
npm run check
npm run test:unit
npm run build
npm run test:e2e
```

The browser suite checks routes, assets, keyboard and focus behavior, accessibility, reduced motion, links, and responsive layouts. Install Playwright Chromium if needed, or set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to an existing Chromium executable. Run `npx playwright install chromium` to install the bundled browser.

After building, run `npm run performance` on Linux with Chrome installed and port 4191 available. The command fetches pinned versions of Serve and Lighthouse with npx and audits the homepage and playground with compression enabled. It exits unsuccessfully if either misses a lab target. See [current results and field study](docs/roadmap.md) for thresholds and limitations. Browser CI checks internal links, script size, layout, accessibility and visual snapshots. Review plot changes in both themes before updating references on Linux with `npx playwright test release.spec.ts --update-snapshots`.

## Motion and labs

Content remains visible without reveal animation. Reduced-motion preferences suppress or shorten motion, and interactive animation controls allow visitors to pause where offered. Test both motion settings and keyboard access when changing interactions. The playground examples are simplified educational simulations with stated assumptions; they are not production services, model evaluations, or evidence of a deployed system.

## Deployment

Pull requests run CI on Node.js 24. Pushes to `main`, the daily activity refresh and manual dispatches use `withastro/action@v6` and `actions/deploy-pages@v5`. GitHub Pages must use GitHub Actions as its source. After deployment, check the homepage, canonical URLs, `/sitemap-index.xml`, `/rss.xml`, résumé downloads, and certificate and project assets on the deployed origin.

## Troubleshooting

- **Dependency or engine errors:** check `node --version`, use a supported Node version, and run `npm ci` from the repository root.
- **Astro cannot write its configuration:** ensure the user configuration directory is writable, or set `XDG_CONFIG_HOME` to a writable directory such as `/tmp/astro-config` for the command.
- **Browser tests cannot launch:** install Playwright Chromium or set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` as above. Run the build first if testing the production preview.
- **Missing media or schema errors:** check the asset path and frontmatter against [authoring](docs/authoring.md); local asset paths are case-sensitive. Check provenance before replacing captures.
- **Résumé regeneration fails:** install `pdflatex`, then run `python scripts/build-resumes.py`; the source is `docs/resume/master-cv.tex`.
