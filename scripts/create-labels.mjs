// Creates one `component:<id>` label per component in the current repo (idempotent). Works on github.com and GitHub Enterprise Server
// (set GH_HOST / GH_ENTERPRISE_TOKEN or run `gh auth login --hostname <host>`).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const d = JSON.parse(readFileSync(new URL('../data/components.json', import.meta.url)));
const color = Object.fromEntries(d.rings.map((r) => [r.id, r.color.slice(1)]));
for (const c of d.components) {
  execFileSync('gh', ['label', 'create', `component:${c.id}`, '--force', '--color', color[c.ring], '--description', `${c.label} (${c.ring})`], { stdio: 'inherit' });
}
