// Turns filed survey responses into data/survey-summary.json: aggregate numbers only (never raw answers, names or free text),
// and only where at least survey.minResponses people stand behind a number.
//   node scripts/sync-survey.mjs                      GitHub: reads issues labelled survey-response with `gh`. Does nothing unless survey.enabled is true.
//   node scripts/sync-survey.mjs --input issues.json  any host: a JSON array of {labels:[name|{name}], body}. For GitLab, export your issues (API or glab) to this shape.
//   --demo marks the summary as demo data; --force runs even when survey.enabled is false.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { load, toResponse, summarize } from './survey-lib.mjs';
const ctx = load(), arg = (k) => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1]; }, has = (k) => process.argv.includes(k);
if (!ctx.survey.enabled && !has('--force') && !arg('--input')) { console.log('survey.enabled is false in data/survey.json: leaving data/survey-summary.json as it is'); process.exit(0); }
const raw = arg('--input') ? JSON.parse(readFileSync(arg('--input'), 'utf8'))
  : JSON.parse(execFileSync('gh', ['issue', 'list', '--label', ctx.survey.labels.response, '--state', 'all', '--limit', '1000', '--json', 'number,body,labels,createdAt'], { encoding: 'utf8' }));
const responses = raw.map((i) => toResponse(i, ctx)).filter(Boolean);
const sum = summarize(responses, ctx, { demo: has('--demo') });
writeFileSync(new URL('../data/survey-summary.json', import.meta.url), JSON.stringify(sum, null, 2) + '\n');
console.log(`${responses.length} responses -> data/survey-summary.json${sum.insufficient ? ` (fewer than ${ctx.survey.minResponses}: numbers withheld)` : ''}`);
