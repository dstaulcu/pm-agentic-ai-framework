// Writes survey/demo-responses.json: synthetic survey issues (deterministic), rendered the way a filed issue looks, so the same parser and
// aggregation used for real responses produce data/survey-summary.json (marked demo). Run: node scripts/seed-survey-demo.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { load, questions, renderBody } from './survey-lib.mjs';
const { survey, data } = load();
let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
const pick = (a) => a[Math.floor(rnd() * a.length)];
// four invented teams, each with a "how far along" bias 0..1
const teams = { 'team/platform': 0.95, 'team/support': 0.75, 'team/finance': 0.45, 'team/research': 0.8 };
const plan = [['team/platform', 'team'], ['team/platform', 'individual'], ['team/platform', 'individual'], ['team/support', 'team'], ['team/support', 'individual'], ['team/support', 'individual'], ['team/support', 'individual'],
  ['team/finance', 'team'], ['team/finance', 'individual'], ['team/finance', 'individual'], ['team/research', 'team'], ['team/research', 'individual'], ['team/research', 'individual'], ['team/research', 'individual']];
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, Math.round(x)));
const deps = ['technique/agent-memory', 'technique/context-management', 'tool/jira', 'team/security', 'technique/ai-guardrails', 'tool/confluence', 'team/platform', 'technique/observability'];
const issues = plan.map(([team, scope], k) => {
  const bias = teams[team], qs = questions(survey, data, scope), a = {};
  a.team = team; if (scope === 'team') a.mode = pick(survey.modes);
  survey.experiences.forEach((e, i) => { const harder = i / survey.experiences.length; let v = clamp(1 + 4 * (bias - harder * 0.45) + (rnd() - 0.5) * 1.6, 1, 5); a[e.id] = survey.likert[(e.reverse ? 6 - v : v) - 1]; });
  for (const [gid] of Object.entries(data.groups)) { const g = ['foundation', 'creation', 'outputs'].includes(gid) ? 0.25 : 0; a['area:' + gid] = survey.levels[clamp(bias * 3 + g - 0.3 + (rnd() - 0.5), 0, 3)] || survey.levels[0]; }
  a.blocker = bias > 0.7 ? pick(['Unclear ownership', 'Security or access approval']) : pick(['Skills or time', 'Skills or time', 'Data quality or access', 'Security or access approval']);
  a.pain = 'Demo response: invented for the template.';
  a.dependsOn = [pick(deps), pick(deps), 'team/security'].filter((x, i, s) => s.indexOf(x) === i).join(', ');
  a.offers = bias > 0.5 ? pick(['technique/agent-memory', 'technique/prompt-engineering', 'tool/jira']) : '';
  return { number: 9000 + k, labels: [{ name: survey.labels.response }, { name: survey.labels[scope] }], body: renderBody(qs, a), createdAt: '2026-12-01T00:00:00Z' };
});
mkdirSync(new URL('../survey/', import.meta.url), { recursive: true });
writeFileSync(new URL('../survey/demo-responses.json', import.meta.url), JSON.stringify(issues, null, 2) + '\n');
console.log(`wrote ${issues.length} synthetic responses to survey/demo-responses.json`);
