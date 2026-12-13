// Generates the survey instruments from data/survey.json:
//   survey/github/survey-individual.yml, survey-team.yml   (GitHub issue forms)
//   survey/gitlab/survey-individual.md,  survey-team.md    (GitLab issue templates)
// They are NOT active until you copy them (see survey/README.md), so the public template repo never offers a live survey.
import { mkdirSync, writeFileSync } from 'node:fs';
import { load, githubForm, gitlabTemplate } from './survey-lib.mjs';
const { survey, data } = load(), out = (f) => new URL(`../survey/${f}`, import.meta.url);
mkdirSync(out('github/'), { recursive: true }); mkdirSync(out('gitlab/'), { recursive: true });
for (const s of ['individual', 'team']) {
  writeFileSync(out(`github/survey-${s}.yml`), githubForm(survey, data, s));
  writeFileSync(out(`gitlab/survey-${s}.md`), gitlabTemplate(survey, data, s));
}
console.log('wrote survey/github/*.yml and survey/gitlab/*.md');
