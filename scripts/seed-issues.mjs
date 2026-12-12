// Creates the demo work items from data/seed-issues.json in the current repo (skips titles that already exist).
//   node scripts/seed-issues.mjs [--dry-run]
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const dry = process.argv.includes('--dry-run');
const seed = JSON.parse(readFileSync(new URL('../data/seed-issues.json', import.meta.url))).issues;
const gh = (...a) => execFileSync('gh', a, { encoding: 'utf8' }).trim();
const existing = new Set(JSON.parse(gh('issue', 'list', '--state', 'all', '--limit', '1000', '--json', 'title')).map((i) => i.title));
gh('label', 'create', 'template-example', '--force', '--color', 'bfbfbf', '--description', 'Demo item from the template; safe to delete');
let made = 0;
for (const [comp, title, state, summary] of seed) {
  if (existing.has(title)) continue;
  if (dry) { console.log(`would create [${state}] ${comp}: ${title}`); continue; }
  const body = `${summary}\n\n**Component:** \`${comp}\`\n\n**Done when**\n- [ ] An operational expression is recorded in \`data/components.json\`\n- [ ] Owner and review date assigned\n\n_Demo item from the template (label \`template-example\`)._`;
  const url = gh('issue', 'create', '--title', title, '--body', body, '--label', `component:${comp},template-example`);
  if (state === 'closed') gh('issue', 'close', url, '--reason', 'completed');
  made++; console.log(url, state);
}
console.log(`${dry ? 'dry run' : 'created ' + made}`);
