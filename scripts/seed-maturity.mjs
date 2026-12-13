// DEMO helper: labels the seeded issues with maturity:N so the page can derive maturity from issue state.
//   closed issue on a component -> maturity:<that component's current level>; its baseline drops by one so closing it matters
//   open issue                  -> maturity:<level + 1> (the next step)
// Idempotent; run `node scripts/create-labels.mjs` first, then `node scripts/sync-issues.mjs` afterwards.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const p = (f) => new URL(`../data/${f}`, import.meta.url);
const d = JSON.parse(readFileSync(p('components.json'))), iss = JSON.parse(readFileSync(p('issues.json'))).issues;
const by = Object.fromEntries(d.components.map((c) => [c.id, c]));
const closedOn = new Set(iss.filter((i) => i.state === 'closed').flatMap((i) => i.components));
const level = Object.fromEntries(d.components.map((c) => [c.id, c.maturity])); // the level the page currently shows
for (const i of iss) {
  const c = by[i.components[0]], m = level[c.id];
  const n = i.state === 'closed' ? Math.max(1, m) : Math.min(3, m + 1);
  execFileSync('gh', ['issue', 'edit', String(i.number), '--add-label', `maturity:${n}`], { stdio: 'inherit' });
}
for (const id of closedOn) by[id].maturity = Math.max(0, level[id] - 1); // baseline before the closed work
writeFileSync(p('components.json'), JSON.stringify(d, null, 2) + '\n');
console.log('labelled', iss.length, 'issues; lowered baseline on', closedOn.size, 'components');
