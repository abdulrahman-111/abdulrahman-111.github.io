# Repository documentation guide

Use these public entry points when maintaining the portfolio's six main project stories. Link to evidence for a specific claim and keep setup prerequisites and limitations visible. These are pointers to the current repositories, not instructions to change them.

| Project | Start here | Documentation to keep clear |
| --- | --- | --- |
| [DarSak](https://github.com/abdulrahman-111/DarSak) | [Architecture](https://github.com/abdulrahman-111/DarSak/blob/main/docs/ARCHITECTURE.md) and [screenshot gallery](https://github.com/abdulrahman-111/DarSak/blob/main/docs/screenshots/README.md) | Explain application boundaries and Supabase configuration; distinguish the public homepage from authenticated workflows. |
| [cityFix](https://github.com/abdulrahman-111/cityFix) | [Evidence and reproduction notes](https://github.com/abdulrahman-111/cityFix/blob/main/docs/evidence.md) and [pickup tests](https://github.com/abdulrahman-111/cityFix/blob/main/backend/tests/test_citycycle.py) | Connect behavior claims to reproducible tests; identify simulated readings and backend prerequisites. |
| [Road to my own shell](https://github.com/abdulrahman-111/Road-to-my-own-shell) | [README](https://github.com/abdulrahman-111/Road-to-my-own-shell/blob/main/README.md) and [micro shell source](https://github.com/abdulrahman-111/Road-to-my-own-shell/blob/main/micro_shell.c) | Identify which shell implementation a command or behavior refers to, and document compilation and platform requirements. |
| [Smart Attendance System](https://github.com/abdulrahman-111/Smart-Attendance-System) | [README and performance section](https://github.com/abdulrahman-111/Smart-Attendance-System#performance) and [requirements](https://github.com/abdulrahman-111/Smart-Attendance-System/blob/main/requirements.txt) | State dataset and camera requirements and the conditions behind evaluation results. The portfolio capture shows a dashboard component, not a working camera pipeline. |
| [Warsha Hub](https://github.com/abdulrahman-111/Warsha_hub) | [README](https://github.com/abdulrahman-111/Warsha_hub/blob/main/README.md) and [requirements](https://github.com/abdulrahman-111/Warsha_hub/blob/main/requirements.txt) | Keep desktop setup and team contributions clear; describe screenshots as interface evidence rather than proof of every workflow. |
| [End-to-end DevOps pipeline](https://github.com/nhahub/NHA-4-147) | [Backend Jenkinsfile](https://github.com/nhahub/NHA-4-147/blob/main/backend/Jenkinsfile) and [MongoDB seed job](https://github.com/nhahub/NHA-4-147/blob/main/k8s/k8s/mongo/seed-job.yaml) | Describe prerequisites and trace the image tag through deployment. The seed command uses `|| true`, so job success alone does not prove data was written. |

For any new benchmark, release or screenshot, record its source and conditions before repeating it in the portfolio. Avoid publishing credentials, private data, or claims that the linked evidence cannot support.

## Review an implementation

Each of the eleven case studies opens with a technical question before the architecture map. The [review data](../src/data/review.ts) connects it to the relevant source, exercise or availability note. The [project archive](https://abdulrahman-111.github.io/projects/#earlier) links another six university projects to their public repositories.

| Project | Reproduction or review | Evidence boundary |
| --- | --- | --- |
| [Complaint analyzer](https://github.com/abdulrahman-111/NLP_customer_support_analyzer/blob/main/README.md) | Compare two complaints with the same intent and different urgency. Review sentiment, classification and reply text separately. | A generated response needs human approval. |
| [Football analysis](https://github.com/abdulrahman-111/Football-Data-Analysis/blob/main/FIFA-APP/models/match_predictor.py) | Inspect the simulator’s team strength table and random sampling. Trace the inputs to the reported evaluation separately. | The app simulation and the match-winner experiment serve different purposes. |
| [Virtual meetings](https://github.com/abdulrahman-111/VEMS-PROJ/blob/main/main.cpp) | Start at the call to VMS(). Trace event creation through the menu, then reopen the sample database to check persistence. | The published capture covers the menu only. Use a copy of the database. |
| [TaxiFlow](https://abdulrahman-111.github.io/projects/taxiflow/#public-source-status) | When code becomes public, fix the feature order and compare original and ONNX output on identical inputs. | The linked repository currently contains a placeholder. |
| [RV32I and miniOS](https://abdulrahman-111.github.io/blog/scheduling-toward-a-minios/) | Calculate waits for the 5, 3 and 7 unit bursts, then compare the schedules in the playground. | The processor is complete. The browser exercise illustrates scheduling while OS work continues. |

## How to document a change

Use this sequence for the repository README and the corresponding case study.

1. State the system boundary, the author’s contribution and what runs today.
2. List the tested runtime, required services, setup commands, sample data and teardown steps. Keep credentials outside the repository.
3. Give a minimal input, expected output and a failure case. Link the executable test or a recorded local session.
4. Document a design choice, the alternative considered, and the cost of that choice. Link the relevant code and editable diagram.
5. Identify what was measured and what remains untested. Include a commit hash, dataset split, units and environment for reported results.

## Portfolio decisions

### Keep the demonstrations local

The browser models scheduling, routing and model evaluation on fixed examples. Visitors can reproduce a failure in a static site without a live cluster or cloud account. The cost is simplified behavior. The Kubernetes lab, for example, reschedules pods instantly. Its throughput represents that model alone.

### Store evidence separately from presentation

The project’s MDX file holds the narrative. The review data points to the relevant file. The architecture data drives the diagram and map. This allows a single code path to generate downloadable files and the interactive walkthrough. Review the three sources together when an implementation changes.

### Preserve the distinction between certification and attendance

The credential index includes professional certification, assessed courses and attendance records. Only include a preview when a redacted source is available. The AWS portal needs a validation code, which the public image conceals. Do not describe a portal link as independent verification.
