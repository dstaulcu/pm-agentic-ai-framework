// Prints the framework board's components for the skills, so they never guess a tag or a maturity.
//   node catalog.mjs                 one line per component (visible rings only)
//   node catalog.mjs --full <id>     everything about one component, with its issues
//   node catalog.mjs --all           include components in hidden rings
//   node catalog.mjs --repo <owner/name | https URL>   which repo's data to read
// Data source, in order: --repo, the plugin setting framework_repo (env CLAUDE_PLUGIN_OPTION_FRAMEWORK_REPO),
// ./data/components.json if the current folder is a clone of the framework repo, then the default repo.
// Remote reads use the GitHub CLI (gh), which already knows your sign-in and works on GitHub Enterprise Server.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const FULL = opt('--full'), ALL = args.includes('--all');
const DEFAULT_REPO = 'dstaulcu/pm-agentic-ai-framework';
const spec = opt('--repo') || process.env.CLAUDE_PLUGIN_OPTION_FRAMEWORK_REPO || '';

function parse(s) { // -> { host, owner, name }
  const m = s.match(/^https?:\/\/([^/]+)\/([^/]+)\/([^/.]+?)(?:\.git)?\/?$/) || s.match(/^()([^/]+)\/([^/]+)$/);
  if (!m) throw new Error(`Cannot read repo "${s}". Use owner/name or a full https URL.`);
  return { host: m[1] || 'github.com', owner: m[2], name: m[3] };
}
function readRemote(r, path) {
  const a = ['api', ...(r.host !== 'github.com' ? ['--hostname', r.host] : []), '-H', 'Accept: application/vnd.github.raw', `repos/${r.owner}/${r.name}/contents/${path}`];
  try { return JSON.parse(execFileSync('gh', a, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] })); }
  catch (e) { throw new Error(`Could not read ${path} from ${r.host}/${r.owner}/${r.name} with gh (${String(e.stderr || e.message).trim().split('\n')[0]}). Is gh signed in to ${r.host}? Try: gh auth login --hostname ${r.host}`); }
}
let data, issues, where;
if (!spec && existsSync('data/components.json') && existsSync('data/journey.json')) {
  data = JSON.parse(readFileSync('data/components.json', 'utf8'));
  issues = existsSync('data/issues.json') ? JSON.parse(readFileSync('data/issues.json', 'utf8')).issues : [];
  where = 'this folder';
} else {
  const r = parse(spec || DEFAULT_REPO);
  data = readRemote(r, 'data/components.json');
  try { issues = readRemote(r, 'data/issues.json').issues; } catch { issues = []; }
  where = `${r.host}/${r.owner}/${r.name}`;
  var repoInfo = r;
}
const MAT = ['Unassessed', 'Prototype', 'Pilot', 'Production'];
const ringShown = Object.fromEntries(data.rings.map((r) => [r.id, r.show !== false]));
const ringLabel = Object.fromEntries(data.rings.map((r) => [r.id, r.label]));
const by = {}; for (const i of issues) for (const id of i.components) (by[id] ||= []).push(i);
// same rule as the page: maturity = highest maturity:N on a CLOSED issue, or the baseline if higher
for (const c of data.components) {
  const mine = by[c.id] || [], done = mine.filter((i) => i.state === 'closed' && i.maturity != null);
  c.base = c.maturity; c.maturity = Math.max(c.base, ...done.map((i) => i.maturity));
  c.next = mine.filter((i) => i.state === 'open' && i.maturity != null && i.maturity > c.maturity).sort((a, b) => a.maturity - b.maturity)[0] || null;
  c.target ??= 3;
}
const list = data.components.filter((c) => ALL || ringShown[c.ring]);

if (FULL) {
  const c = data.components.find((x) => x.id === FULL);
  if (!c) { console.error(`No component "${FULL}". Run without --full to list ids.`); process.exit(1); }
  console.log(`${c.label}  [id: ${c.id}]`);
  console.log(`ring: ${ringLabel[c.ring]}   tags: ${(c.tags || []).map((t) => '#' + t).join(' ') || 'none'}`);
  console.log(`maturity: ${MAT[c.maturity]} (${c.maturity})  target: ${MAT[c.target]} (${c.target})  next level label: ${c.maturity < 3 ? 'maturity:' + (c.maturity + 1) : 'none (production)'}`);
  if (c.description) console.log(`description: ${c.description}`);
  for (const k of ['requires', 'success']) if (c[k]?.length) console.log(`${k}:\n${c[k].map((x) => '  - ' + x).join('\n')}`);
  console.log(`next unlock: ${c.next ? `#${c.next.number} ${c.next.title} (${c.next.url})` : 'no open issue is labelled for the next level'}`);
  console.log('issues:'); for (const i of by[c.id] || []) console.log(`  #${i.number} [${i.state}${i.maturity != null ? ', maturity:' + i.maturity : ''}] ${i.title}  ${i.url}`);
  if (!(by[c.id] || []).length) console.log('  (none)');
  process.exit(0);
}
console.log(`# source: ${where}`);
console.log(`# facets: ${Object.keys(data.tagFacets || {}).join(', ')}`);
console.log(`# projectTag: ${data.projectTag || '(not set)'}`);
if (repoInfo) console.log(`# repo: ${repoInfo.host === 'github.com' ? '' : 'https://' + repoInfo.host + '/'}${repoInfo.owner}/${repoInfo.name}`);
console.log('# id | tag | label | ring | maturity -> target | next unlock');
for (const c of list) console.log([c.id, (c.tags || []).map((t) => '#' + t).join(' '), c.label, ringLabel[c.ring], `${MAT[c.maturity]} -> ${MAT[c.target]}`, c.next ? `#${c.next.number}` : '-'].join(' | '));
