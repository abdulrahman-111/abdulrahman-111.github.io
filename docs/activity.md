# Public GitHub activity

The Pages workflow refreshes `src/data/activity.json` on pushes, manual runs, and daily at 04:17 UTC. The build runner uses the workflow's GitHub token to read the public profile, public events, repositories and successful Pages workflow runs. The token stays on the runner and is never written to the site. The latest commit is the latest commit on the default branch of the most recently pushed eligible public, non-fork, non-archived repository; it is not necessarily authored by the profile owner. The deployment shown is the most recent successful run of the Pages workflow, so a build shows the previous successful deployment.

The chart counts events returned by GitHub's public events API, not contributions or private activity. It shows 35 calendar days ending on the snapshot date, using at most the latest 100 public events; older events may be missing. Its date is fixed to the snapshot so a stale cache is apparent.

Actions caches the last generated snapshot across builds. If the API is unavailable or rate limited, the script keeps that snapshot; on a first failure the checked-in public snapshot remains visible with its original date. Local builds use the checked-in data unless `node scripts/fetch-activity.mjs` is run. Set `GITHUB_TOKEN` in the environment if authenticated API limits are needed. The workflow cache is best-effort and may expire under GitHub's cache retention policy.

The commit link is limited to reviewed public projects listed in `scripts/fetch-activity.mjs`. Show its short SHA and date. Keep commit subjects and unreviewed project names out of the automatic refresh.
