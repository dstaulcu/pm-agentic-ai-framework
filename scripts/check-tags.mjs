// Checks every card's tags against the shared tag registry's manifest (registry.json).
// Usage: node scripts/check-tags.mjs [registry.json path or URL]
// Default: the public registry's main branch. The page itself never contacts the registry; only this script does.
// Fails if a card has no tag, a tag is not <facet>/<name>, its facet or tag is not in the registry, or the tag is deprecated.
// A tag the registry marks "proposed" passes with a note, so cards can use a tag while its registry pull request is open.
import { readFileSync } from 'node:fs';

const src = process.argv[2] || 'https://raw.githubusercontent.com/dstaulcu/tag-registry/main/registry.json';
const reg = /^https?:\/\//.test(src) ? await (await fetch(src)).json() : JSON.parse(readFileSync(src, 'utf8'));
const tags = new Map(reg.tags.map((t) => [t.tag, t]));
const { components } = JSON.parse(readFileSync(new URL('../data/components.json', import.meta.url), 'utf8'));
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const errors = [], proposed = new Set();
for (const c of components) {
  if (!Array.isArray(c.tags) || !c.tags.length) { errors.push(`${c.id}: no tags`); continue; }
  for (const t of c.tags) {
    const [facet, name, ...more] = String(t).split('/');
    if (more.length || !name || !NAME.test(name)) errors.push(`${c.id}: "${t}" is not <facet>/<name>`);
    else if (!reg.facets.includes(facet)) errors.push(`${c.id}: "${t}" uses facet "${facet}", which the registry does not define`);
    else if (!tags.has(t)) errors.push(`${c.id}: "${t}" is not in the registry`);
    else if (tags.get(t).status === 'deprecated') errors.push(`${c.id}: "${t}" is deprecated; use ${tags.get(t).replaced_by}`);
    else if (tags.get(t).status === 'proposed') proposed.add(t);
  }
}
if (proposed.size) console.log(`${proposed.size} tag(s) are still proposed in the registry: ${[...proposed].sort().join(', ')}`);
if (errors.length) { console.error(errors.join('\n')); console.error(`${errors.length} problem(s) against ${src}`); process.exit(1); }
console.log(`${components.length} cards, every tag is in the registry (${src})`);
