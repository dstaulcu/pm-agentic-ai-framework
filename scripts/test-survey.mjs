// Regression test for the survey: forms and parser agree, both templates round-trip, tags parse, small groups are withheld.
//   node scripts/test-survey.mjs
import { load, questions, githubForm, gitlabTemplate, renderBody, toResponse, tagsIn, summarize } from './survey-lib.mjs';
const ctx = load(), fails = []; const ok = (c, m) => { if (!c) fails.push(m); };
const answers = (qs) => {
  const a = { team: '#Team/Platform', mode: ctx.survey.modes[0], blocker: ctx.survey.blockers[0], dependsOn: 'we need technique/agent-memory and team/security, plus #tool/jira', offers: 'Technique/Prompt-Engineering', pain: 'slow' };
  for (const e of ctx.survey.experiences) a[e.id] = ctx.survey.likert[3];
  for (const q of qs.filter((x) => x.id.startsWith('area:'))) a[q.id] = ctx.survey.levels[2];
  return a;
};
for (const scope of ['individual', 'team']) {
  const qs = questions(ctx.survey, ctx.data, scope), a = answers(qs), labels = [{ name: 'survey-response' }, { name: 'survey-' + scope }];
  ok(new Set(qs.map((q) => q.label)).size === qs.length, `${scope}: question labels must be unique (the parser matches on them)`);
  // 1. a GitHub-rendered body
  const r1 = toResponse({ labels, body: renderBody(qs, a) }, ctx);
  // 2. the GitLab template, filled in by writing after "Your answer:"
  let md = gitlabTemplate(ctx.survey, ctx.data, scope).split('\n### ');
  md = [md[0], ...md.slice(1).map((sec) => { const label = sec.slice(0, sec.indexOf('\n')), q = qs.find((x) => x.label === label); return sec.replace(/Your answer: ?/, () => 'Your answer: ' + (a[q.id] ?? '')); })].join('\n### ');
  const r2 = toResponse({ labels, body: md }, ctx);
  for (const [n, r] of [['github', r1], ['gitlab', r2]]) {
    ok(r && r.scope === scope, `${scope}/${n}: scope`); ok(r.team === 'team/platform', `${scope}/${n}: team normalised, got ${r.team}`);
    ok(r.blocker === ctx.survey.blockers[0], `${scope}/${n}: blocker, got ${r.blocker}`);
    ok(r.depends.join() === 'technique/agent-memory,team/security,tool/jira', `${scope}/${n}: depends ${r.depends}`); ok(r.offers.join() === 'technique/prompt-engineering', `${scope}/${n}: offers ${r.offers}`);
    ok(Object.keys(r.exp).length === ctx.survey.experiences.length, `${scope}/${n}: all experiences parsed`); ok(Object.keys(r.areas).length === Object.keys(ctx.data.groups).length && Object.values(r.areas).every((v) => v === 2), `${scope}/${n}: areas parsed`);
    ok(r.exp['e-context-in-heads'] === 2, `${scope}/${n}: reverse-scored statement (4 -> 2), got ${r.exp['e-context-in-heads']}`);
  }
}
ok(Object.keys(toResponse({ labels: ['survey-response'], body: `### Maturity: Foundation\n\n${ctx.survey.unknown}` }, ctx).areas).length === 0, "'Don't know' must not count as 0");
ok(toResponse({ labels: [{ name: 'bug' }], body: 'x' }, ctx) === null, 'non-survey issues are ignored');
ok(tagsIn('Technique/Agent-Memory, #tool/jira; team/security. https://x.com/tool/y a@tool/z').join() === 'technique/agent-memory,tool/jira,team/security', `tag parsing, got ${tagsIn('Technique/Agent-Memory, #tool/jira; team/security. https://x.com/tool/y a@tool/z')}`);
const r = toResponse({ labels: ['survey-response', 'survey-team'], body: renderBody(questions(ctx.survey, ctx.data, 'team'), answers(questions(ctx.survey, ctx.data, 'team'))) }, ctx);
ok(summarize([r, r], ctx).insufficient === true && !summarize([r, r], ctx).areas, 'fewer than minResponses: no numbers');
const s3 = summarize([r, r, r], ctx); ok(!s3.insufficient && s3.areas.every((a) => a.mean === 2) && s3.dependsOn.some((d) => d.tag === 'technique/agent-memory' && d.n === 3 && d.component === ctx.data.components.find((c) => c.tags.includes('technique/agent-memory')).id), 'three responses: numbers appear and dependencies map to components');
ok(JSON.stringify(s3).indexOf('slow') < 0 && !/survey-team|@/.test(JSON.stringify(s3).replace(/team\/[a-z-]+/g, '')), 'summary must not contain free text');
for (const s of ['individual', 'team']) { ok(githubForm(ctx.survey, ctx.data, s).includes('required: true'), `${s}: github form`); }
console.log(fails.length ? `FAILED\n- ${fails.join('\n- ')}` : 'survey tests ok'); process.exit(fails.length ? 1 : 0);
