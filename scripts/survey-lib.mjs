// Shared by build-survey, sync-survey and seed-survey-demo: the question list (one source for both the forms and the parser),
// issue-body rendering and parsing, and the aggregation. Pure functions; no network.
import { readFileSync } from 'node:fs';
const rd = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));
export const load = () => ({ survey: rd('survey.json'), data: rd('components.json'), journey: rd('journey.json') });

// ---- the questions, per scope ('individual' | 'team')
export function questions(survey, data, scope) {
  const T = survey.text, qs = [];
  qs.push({ id: 'team', kind: 'input', label: T.team, hint: T.teamHint, required: scope === 'team' });
  if (scope === 'team') qs.push({ id: 'mode', kind: 'dropdown', label: T.mode, options: survey.modes, required: true });
  for (const e of survey.experiences) qs.push({ id: e.id, kind: 'scale', label: e.text, options: survey.likert, required: true, section: 'Work experiences' });
  for (const [gid, glabel] of Object.entries(data.groups)) {
    const cs = data.components.filter((c) => c.group === gid); if (!cs.length) continue;
    const eg = cs.slice(0, 4).map((c) => c.label).join(', ') + (cs.length > 4 ? `, and ${cs.length - 4} more` : '');
    qs.push({ id: 'area:' + gid, kind: 'level', label: `Maturity: ${glabel}`, hint: `Covers ${eg}. Choose the level that is true for ${scope === 'team' ? 'your team' : 'your own work'} today.`, options: [...survey.levels, survey.unknown], required: true, section: 'Maturity by area' });
  }
  qs.push({ id: 'blocker', kind: 'dropdown', label: T.blocker, options: survey.blockers, required: true, section: 'What gets in the way' });
  qs.push({ id: 'pain', kind: 'textarea', label: T.pain, required: false });
  qs.push({ id: 'dependsOn', kind: 'textarea', label: T.dependsOn, hint: T.dependsOnHint, required: false, section: 'Dependencies' });
  qs.push({ id: 'offers', kind: 'textarea', label: T.offers, hint: T.offersHint, required: false });
  return qs;
}

const INTRO = {
  individual: 'About 5 minutes. Answer for your own work. Responses are issues in this repository, so everyone with access to it can read yours: no confidential details, and use a team tag if you want your answers grouped with your team.',
  team: 'About 15 minutes, best done together in a retro or planning session. Answer for the team as agreed in the room. Responses are issues in this repository, so everyone with access to it can read them: no confidential details.',
};
const TITLE = { individual: 'Survey (individual): ', team: 'Survey (team): ' };
const q = (s) => JSON.stringify(s); // JSON strings are valid YAML scalars

// ---- GitHub issue form (YAML)
export function githubForm(survey, data, scope) {
  const L = survey.labels, qs = questions(survey, data, scope);
  const out = [`name: ${q(scope === 'team' ? 'Survey: my team' : 'Survey: me')}`, `description: ${q(scope === 'team' ? 'Diagnose where your team stands: experiences, maturity by area and dependencies.' : 'Diagnose where your work stands: experiences, maturity by area and dependencies.')}`,
    `title: ${q(TITLE[scope] + new Date().getFullYear())}`, `labels: [${q(L.response)}, ${q(L[scope])}]`, 'body:',
    '  - type: markdown', '    attributes:', `      value: ${q(INTRO[scope])}`];
  for (const x of qs) {
    out.push(`  - type: ${x.kind === 'input' ? 'input' : x.kind === 'textarea' ? 'textarea' : 'dropdown'}`, `    id: ${x.id.replace(/[^a-z0-9_-]/gi, '-')}`, '    attributes:', `      label: ${q(x.label)}`);
    if (x.hint) out.push(`      description: ${q(x.hint)}`);
    if (x.options) out.push('      options:', ...x.options.map((o) => `        - ${q(o)}`));
    if (x.required) out.push('    validations:', '      required: true');
  }
  return out.join('\n') + '\n';
}

// ---- GitLab issue template (Markdown; GitLab has no forms). Quick actions set labels and make it confidential.
export function gitlabTemplate(survey, data, scope) {
  const L = survey.labels, qs = questions(survey, data, scope);
  const out = [`/label ~${L.response} ~${L[scope]}`, '/confidential', '', `<!-- ${INTRO[scope]} Write your answer after "Your answer:" and leave the headings as they are. -->`, ''];
  for (const x of qs) {
    out.push(`### ${x.label}`, '');
    if (x.hint) out.push(`<!-- ${x.hint} -->`);
    if (x.options) out.push(`<!-- Options: ${x.options.join(' | ')} -->`);
    out.push(`Your answer: `, '');
  }
  return out.join('\n');
}

// ---- issue bodies: what GitHub renders from a form (and what we ask GitLab users to write)
export const renderBody = (qs, answers) => qs.map((x) => `### ${x.label}\n\n${answers[x.id] ?? '_No response_'}`).join('\n\n') + '\n';
const norm = (s) => s.replace(/\s+/g, ' ').trim().toLowerCase();

export function parseBody(body, qs) {
  const byLabel = new Map(qs.map((x) => [norm(x.label), x])), answers = {};
  for (const sec of String(body || '').replace(/\r\n/g, '\n').split(/^### /m).slice(1)) {
    const nl = sec.indexOf('\n'), head = norm(sec.slice(0, nl < 0 ? sec.length : nl)), x = byLabel.get(head); if (!x) continue;
    let a = nl < 0 ? '' : sec.slice(nl + 1).replace(/<!--[\s\S]*?-->/g, '');
    const m = a.lastIndexOf('Your answer:'); if (m >= 0) a = a.slice(m + 12);
    a = a.trim(); if (!a || a === '_No response_') continue;
    answers[x.id] = a;
  }
  return answers;
}

const TAG = /(?<![a-z0-9\/:.@-])((?:technique|tool|project|area|with|objective|org|team|person)\/[a-z0-9][a-z0-9-]*)/gi;
export const tagsIn = (s) => [...new Set([...String(s || '').matchAll(TAG)].map((m) => m[1].toLowerCase()))];
const digit = (a) => { const m = /^\s*([0-5])\b/.exec(a || ''); return m ? +m[1] : null; };

// issue -> response (null if it is not a survey response)
export function toResponse(issue, { survey, data }) {
  const names = (issue.labels || []).map((l) => (typeof l === 'string' ? l : l.name)), L = survey.labels;
  if (!names.includes(L.response)) return null;
  const scope = names.includes(L.team) ? 'team' : 'individual', qs = questions(survey, data, scope), a = parseBody(issue.body, qs);
  const r = { scope, team: (a.team || '').toLowerCase().replace(/^#/, '').trim() || '(unspecified)', exp: {}, areas: {}, blocker: a.blocker || null, depends: tagsIn(a.dependsOn), offers: tagsIn(a.offers) };
  for (const e of survey.experiences) { const v = digit(a[e.id]); if (v != null && v >= 1) r.exp[e.id] = e.reverse ? 6 - v : v; }
  for (const gid of Object.keys(data.groups)) { const v = digit(a['area:' + gid]); if (v != null && v <= 3) r.areas[gid] = v; }
  return r;
}

// ---- aggregation: only numbers, and only where at least minResponses people stand behind them
export function summarize(responses, { survey, data, journey }, { demo = false } = {}) {
  const min = survey.minResponses, n = responses.length, count = (s) => responses.filter((r) => r.scope === s).length;
  const out = { generatedAt: new Date().toISOString(), demo, minResponses: min, counts: { individual: count('individual'), team: count('team'), total: n } };
  if (n < min) { out.insufficient = true; return out; }
  const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length, r2 = (x) => Math.round(x * 100) / 100;
  const stageOf = (rs) => journey.stages.map((st) => {
    const per = rs.map((r) => { const v = survey.experiences.filter((e) => e.stage === st.id && r.exp[e.id] != null).map((e) => r.exp[e.id]); return v.length ? mean(v) : null; }).filter((x) => x != null);
    return { id: st.id, label: st.label, n: per.length, avg: per.length >= min ? r2(mean(per)) : null };
  });
  const est = (stages) => { const i = stages.findIndex((s) => s.avg != null && s.avg < 3.5); return i < 0 ? stages[stages.length - 1].id : stages[i].id; };
  out.stages = stageOf(responses); out.stage = est(out.stages);
  const areasOf = (rs) => Object.entries(data.groups).map(([id, label]) => { const v = rs.map((r) => r.areas[id]).filter((x) => x != null); return { id, label, n: v.length, mean: v.length >= min ? r2(mean(v)) : null }; });
  out.areas = areasOf(responses);
  const tally = (vals) => { const m = new Map(); for (const v of vals) m.set(v, (m.get(v) || 0) + 1); return [...m].filter(([, k]) => k >= min).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])); };
  out.blockers = tally(responses.map((r) => r.blocker).filter(Boolean)).map(([text, k]) => ({ text, n: k }));
  const tagToComp = Object.fromEntries(data.components.flatMap((c) => (c.tags || []).map((t) => [t.toLowerCase(), c])));
  const deps = (key) => tally(responses.flatMap((r) => r[key])).slice(0, 12).map(([tag, k]) => ({ tag, n: k, component: tagToComp[tag]?.id || null, label: tagToComp[tag]?.label || null }));
  out.dependsOn = deps('depends'); out.offers = deps('offers');
  const teams = new Map(); for (const r of responses) if (r.team !== '(unspecified)') (teams.get(r.team) || teams.set(r.team, []).get(r.team)).push(r);
  out.teams = [...teams].filter(([, rs]) => rs.length >= min).map(([team, rs]) => { const st = stageOf(rs); return { team, n: rs.length, stage: est(st), areas: areasOf(rs).map(({ id, mean: m }) => ({ id, mean: m })) }; }).sort((a, b) => b.n - a.n);
  return out;
}
