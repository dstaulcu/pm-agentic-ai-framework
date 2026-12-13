# Diagnostic survey

A short survey that individuals, teams and (by rolling teams up) a whole organization can run to see where work really stands: how work feels day to day, maturity by area, and what they depend on. It lives in the repo and uses issues as the response store, so there is nothing to host.

**It is switched off in this repo.** The forms below are not active until you copy them into an issue-template folder, so the public template never offers a live survey. The page's **Survey** button shows demo results (clearly marked) so you can see what you would get.

## What is here
| File | What it is |
|---|---|
| `../data/survey.json` | The questions and settings. Edit wording here, then `node scripts/build-survey.mjs`. |
| `github/survey-individual.yml`, `github/survey-team.yml` | GitHub issue forms (generated). |
| `gitlab/survey-individual.md`, `gitlab/survey-team.md` | GitLab issue templates (generated). GitLab has no forms, so people write after "Your answer:". The quick actions at the top set the labels and make the issue confidential. |
| `demo-responses.json` | 14 invented responses (`node scripts/seed-survey-demo.mjs`) that produce the demo results. |
| `../data/survey-summary.json` | The aggregates the page shows. Numbers only; no names, no answers, no free text. |

## Three levels
- **Individual** (5 minutes): answers for their own work.
- **Team** (15 minutes): best run together in a retro; one response per team per round.
- **Organization**: not a form. It is the roll-up of all responses, with each team grouped by the tag they enter (for example `team/platform`).

## Turn it on (GitHub or GitHub Enterprise Server)
1. **Use a private repository, or one whose readers are exactly the people you are surveying.** Responses are issues, and issues are visible to everyone who can read the repo. GitHub has no confidential issues. Do not run a real survey in a public repo.
2. Copy `survey/github/*.yml` into `.github/ISSUE_TEMPLATE/`. Issue forms need a GitHub Enterprise Server version that supports them; check yours.
3. `node scripts/create-labels.mjs` (adds `survey-response`, `survey-individual`, `survey-team`).
4. Set `"enabled": true` in `data/survey.json`. The workflows then run `node scripts/sync-survey.mjs` on every issue change and nightly, and the page shows live results.
5. Delete the demo: run `node scripts/sync-survey.mjs` once (it overwrites `data/survey-summary.json`) and remove `survey/demo-responses.json`.

## Turn it on (GitLab)
1. Copy `survey/gitlab/*.md` into `.gitlab/issue_templates/`. Responses are confidential issues from the first moment (the template says so), so only project members can read them.
2. The page links to `issues/new?issuable_template=survey-team` and `survey-individual` once `"enabled": true`.
3. The aggregation script reads GitHub with `gh`. For GitLab, export the issues to a JSON array of `{ "labels": ["survey-response", "survey-team"], "body": "..." }` and run `node scripts/sync-survey.mjs --input export.json`. A native GitLab reader is not built.

## What it will not do
- **No anonymity.** An issue shows its author. Ask people to keep answers free of confidential detail, and keep the survey in a repo of the right audience.
- **No numbers for small groups.** Any number backed by fewer than `minResponses` (default 3) people is withheld, and the page publishes only aggregates.
- **No live submission from the page.** A static page cannot write anywhere. The page links to the form; the form creates the issue.
- **Self-reported is not measured.** The page puts what people say beside what the board derives from closed issues and flags large differences. Treat a gap as a question to ask, not a verdict.
- **Not tested on a real GitHub Enterprise Server or GitLab instance.** The form syntax parses, the parser round-trips, and the page runs; the live submit path has not been exercised here.
