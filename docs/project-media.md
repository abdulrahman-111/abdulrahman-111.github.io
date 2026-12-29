# Project media provenance

Captured 3 December 2026. Project sources were cloned through GitHub and run in the Cloud workspace. Public portfolio assets contain no credentials or private identifiers.

| Repository | Source commit | Capture |
| --- | --- | --- |
| [DarSak](https://github.com/abdulrahman-111/DarSak) | `4c53fa222b814b8fc12157467c0fa76021b8b422` | Next.js public homepage; no authenticated backend configured. |
| [cityFix](https://github.com/abdulrahman-111/cityFix) | `2541ea102918db4c3e28f52d076b4b8daa5e2748` | Next.js `/smart-bin` in default browser-only mock mode. |
| [Warsha_hub](https://github.com/abdulrahman-111/Warsha_hub) | `f1eaa0c9daaf38e54f9a431b2e1ca49871c544c3` | PySide6 sign-in window, offscreen Qt rendering. |
| [Football-Data-Analysis](https://github.com/abdulrahman-111/Football-Data-Analysis) | `8b76eaa4d11856364f7dc9780d34ad0a4f4a8fbc` | PySide6 dashboard with default application styling; figures are demo content. |
| [NLP_customer_support_analyzer](https://github.com/abdulrahman-111/NLP_customer_support_analyzer) | `5a3d2c7716224fe65e680a7026a60bbbe09df3e1` | Streamlit input form; no inference result claimed. |
| [Smart-Attendance-System](https://github.com/abdulrahman-111/Smart-Attendance-System) | `cf8d03979799ef55bbee93499f858af5b1a8314a` | PySide6 dashboard component only. Full app blocked by OpenCV compatibility; camera/model pipeline not running. |
| [Road-to-my-own-shell](https://github.com/abdulrahman-111/Road-to-my-own-shell) | `2e7cc8f2494221e345562680fdf051e1c1266522` | Compiled `micro_shell.c` with entry-point alias; actual stdout rendered as a terminal transcript. |
| [VEMS-PROJ](https://github.com/abdulrahman-111/VEMS-PROJ) | `59f49195b044ac56f6645ebbef6f59eb8437c45c` | Compiled C++ + bundled SQLite; ran against a copied sample DB with a synthetic account. Menu stdout rendered as a terminal transcript. |

## Architecture illustrations

The DevOps pipeline and TaxiFlow use SVG architectural diagrams. The RV32I and C7 previews show the pipeline and task views from the C7 team’s [riscVisualizer](https://github.com/abdulrahman-111/riscVisualizer). Course figures and console transcripts come from the C7 technical manual and recorded benchmarks.

Images have 640px thumbnails and full-size WebP previews. The complete project image set is approximately 400 KB. Certificates reuse the existing 16 redacted source previews and now support keyboard-accessible enlargement.

## Capture procedure

- Web apps: install lockfile dependencies in a separate checkout; run a loopback-only development server; capture with Chromium at 1440 × 960. No production credentials.
- Qt apps: launch the application window/component with `QT_QPA_PLATFORM=offscreen`; grab the widget after layout.
- Shell: `gcc -Dmicroshell_main=main micro_shell.c -o micro`; exercise `pwd`, `echo`, a local variable, and `exit`.
- VEMS: compile repository C++ files plus bundled SQLite; use a disposable copy of the sample DB and a synthetic account.
- Convert captures to WebP with dimensions retained; smaller variants are thumbnails.

Reference design: [Ziad-7 portfolio](https://github.com/Ziad-7/Ziad-7.github.io). The visual concept informed the original opening sequence, focus visualization, and educational sandbox; its code and personal content were not copied.

## Silent walkthroughs

The recordings use the same source revisions listed above. Both use native video controls, a WebP poster, no automatic playback and a nearby text description.

- CityFix runs locally from `apps/web`. Start the development server, open `/smart-bin` in English, raise the fill slider from 45% to 90% and select **Empty the bin**. The alert begins at 80%. The clip uses browser frames from this simulation.
- For the shell replay, compile `gcc -Dmicroshell_main=main micro_shell.c -o shell` and start it in a disposable directory. Run `pwd`, `echo hello > note.txt`, `cat note.txt`, then `exit`. The replay renders the captured terminal text with typing delays for readability. It preserves the Nano prompt printed by the Micro source.

## Editable architecture diagrams

Open [portfolio.drawio](https://abdulrahman-111.github.io/architecture/portfolio.drawio) in diagrams.net using **File → Open from → Device**. Each tab is one project. Select a shape to edit its text or drag its connectors. Individual case studies also offer a full-size SVG and a single-page draw.io download.

| Project | What the diagram follows | Evidence and limits |
| --- | --- | --- |
| DevOps pipeline | Hosts, image tags and secrets converge on the cluster | [Delivery case study](../src/content/projects/end-to-end-devops-pipeline.mdx) links to the Jenkinsfile and seed job. A successful hook can mask a failed seed. |
| CityFix | Pickup requests and simulated readings reach FastAPI | [Repository overview](https://github.com/abdulrahman-111/cityFix/blob/2541ea102918db4c3e28f52d076b4b8daa5e2748/README.md) describes local SQLite. The standalone demo is disconnected. |
| DarSak | Two applications share authentication, records and storage | [Application boundaries](../src/content/projects/darsak.mdx) distinguish deployment and session ownership. |
| Complaint analyzer | Intent, sentiment and topics share the same input | [Model pipeline](../src/content/projects/customer-complaint-analyzer.mdx) describes optional generation and review. |
| Smart Attendance | Three classification paths feed a desktop session | [Model evaluation](../src/content/projects/smart-attendance-system.mdx) explains how the training domains differ. |
| FIFA | Three transfer estimates inform one scouting decision | [Transfer engine](../src/content/projects/fifa-career-mode-ai-assistant.mdx) distinguishes the team’s other models. |
| Warsha Hub | Stored records feed search, ranking and recommendations | [Discovery algorithms](../src/content/projects/warsha-hub.mdx) describe the derived indexes. |
| Micro shell | Built-ins stay in the parent and external commands fork | [C implementation](https://github.com/abdulrahman-111/Road-to-my-own-shell/blob/2e7cc8f2494221e345562680fdf051e1c1266522/micro_shell.c#L57-L117) calls redirection before execvp. |
| Virtual Meetings | Capacity determines registration or waitlisting | [Scheduling case study](../src/content/projects/virtual-meetings-system.mdx) covers participation and storage. |
| TaxiFlow | Training artifacts and validated requests meet at inference | [Description only](../src/content/projects/taxiflow.mdx). The public repository has no service implementation. |
| RV32I | Instruction fetch and decode | [CPU and benchmarks](../src/content/projects/rv32i-cpu.mdx) |
| C7 | SoC, timer and preemption | [MiniOS documentation](../src/content/projects/rv32i-minios.mdx) |

Edit [architecture.ts](../src/data/architecture.ts) to change the published diagrams. Positions use columns a–c and rows 1–3. Connect adjacent columns and keep labels short. The [static endpoint](../src/pages/architecture/%5Bfile%5D.ts) builds both formats from the same data. Edits to downloaded copies stay local. Rebuild, check the compact mobile view and run the architecture file test before publishing.
