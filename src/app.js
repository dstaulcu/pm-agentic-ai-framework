import { RADII, VIEW, center, layoutRing, wrap } from './ring-layout.js';

const [data, issueData, journey] = await Promise.all([
  fetch('data/components.json').then((r) => r.json()),
  fetch('data/issues.json').then((r) => r.json()).catch(() => ({ issues: [] })),
  fetch('data/journey.json').then((r) => r.json()).catch(() => ({ stages: [] })),
]);
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, text) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text != null) e.textContent = text;
  return e;
};
const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) k === 'class' ? (e.className = v) : e.setAttribute(k, v);
  kids.flat().forEach((k) => e.append(k));
  return e;
};

const MATURITY = ['Unassessed', 'Idea / prototype', 'Pilot / partial', 'Production'];
const MCOL = ['#f4f1ea', '#fde9a8', '#b9e0b0', '#5cb85c'];
const state = { mode: 'maturity', ring: '', group: '', q: '', sel: null };

const issuesBy = {};
for (const i of issueData.issues) for (const id of i.components) (issuesBy[id] ||= []).push(i);
const openCount = (id) => (issuesBy[id] || []).filter((i) => i.state === 'open').length;
const ringOf = Object.fromEntries(data.rings.map((r) => [r.id, r]));

function fillFor(c) {
  if (state.mode === 'maturity') return MCOL[c.maturity] ?? MCOL[0];
  const n = openCount(c.id);
  return n === 0 ? '#f4f1ea' : n === 1 ? '#ffd6a5' : n === 2 ? '#ffab6b' : '#ff7a45';
}
function visible(c) {
  if (state.ring && c.ring !== state.ring) return false;
  if (state.group && c.group !== state.group) return false;
  if (state.q && !c.label.toLowerCase().includes(state.q)) return false;
  return true;
}

// ---- diagram
const svg = el('svg', { viewBox: `0 0 ${VIEW.w} ${VIEW.h}`, role: 'img' });
const rings = data.rings;
[...rings].reverse().forEach((r, ri) => {
  const i = rings.length - 1 - ri, c = center(i);
  svg.append(el('circle', { cx: c.x, cy: c.y, r: RADII[i], class: 'ring', stroke: r.color, 'data-ring': r.id }));
});
rings.forEach((r, i) => { // ring titles along the tangent point at the top of each crescent
  const c = center(i);
  const t = el('text', { x: c.x + RADII[i] * 0.02, y: c.y - RADII[i] + 22, class: 'ringlabel', fill: r.color, 'text-anchor': 'middle' }, r.label);
  svg.append(t);
});
const nodeEls = {};
rings.forEach((r, i) => {
  const comps = data.components.filter((c) => c.ring === r.id);
  const pos = layoutRing(i, comps.length);
  comps.forEach((c, k) => {
    const p = pos[k];
    const g = el('g', { class: 'node', tabindex: 0, role: 'button', 'aria-label': c.label, 'data-id': c.id, transform: `translate(${p.x - p.w / 2},${p.y - p.h / 2})` });
    g.append(el('rect', { width: p.w, height: p.h, rx: 10, stroke: r.color }));
    const lines = wrap(c.label, p.w).slice(0, p.h < 40 ? 2 : 3), lh = 13.5, y0 = p.h / 2 - ((lines.length - 1) * lh) / 2 + 4;
    lines.forEach((ln, li) => g.append(el('text', { x: p.w / 2, y: y0 + li * lh, 'text-anchor': 'middle' }, ln)));
    const badge = el('g', { class: 'badge' });
    badge.append(el('circle', { cx: p.w - 4, cy: 4, r: 9 }), el('text', { x: p.w - 4, y: 8, 'text-anchor': 'middle' }, '0'));
    g.append(badge);
    g.append(el('title', {}, c.label));
    g.addEventListener('click', () => select(c.id));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(c.id); } });
    svg.append(g); nodeEls[c.id] = g;
  });
});
document.getElementById('diagram').append(svg);

function paint() {
  for (const c of data.components) {
    const g = nodeEls[c.id], n = openCount(c.id);
    g.querySelector('rect').setAttribute('fill', fillFor(c));
    g.classList.toggle('dim', !visible(c));
    g.classList.toggle('sel', state.sel === c.id);
    const b = g.querySelector('.badge');
    b.style.display = n ? '' : 'none';
    b.querySelector('text').textContent = n;
  }
  const L = document.getElementById('legend'); L.replaceChildren();
  const items = state.mode === 'maturity'
    ? MATURITY.map((m, i) => [MCOL[i], m]) : [['#f4f1ea', '0 open issues'], ['#ffd6a5', '1'], ['#ffab6b', '2'], ['#ff7a45', '3+']];
  items.forEach(([c, t]) => L.append(h('span', { class: 'lg' }, h('i', { style: `background:${c}` }), t)));
  const gaps = data.components.filter((c) => c.expressions.length === 0).length;
  L.append(h('span', { class: 'lg stat' }, `${data.components.length} components · ${gaps} with no operational expression · ${issueData.issues.filter((i) => i.state === 'open').length} open issues`));
}

// ---- panel
function select(id) { state.sel = id; history.replaceState(null, '', '#' + id); renderPanel(); paint(); }
function renderPanel() {
  const P = document.getElementById('panel'); P.replaceChildren();
  const c = data.components.find((x) => x.id === state.sel);
  if (!c) { P.append(h('p', { class: 'hint' }, 'Click a component to see its operational expressions and linked work.')); return; }
  const r = ringOf[c.ring];
  P.append(
    h('div', { class: 'tag', style: `color:${r.color}` }, `${r.label} · ${data.groups[c.group]}`),
    h('h2', {}, c.label),
    h('p', { class: 'mat' }, `Maturity: ${MATURITY[c.maturity]}`),
  );
  if (c.description) P.append(h('p', {}, c.description));
  P.append(h('h3', {}, 'Operational expressions'));
  P.append(c.expressions.length
    ? h('ul', {}, c.expressions.map((x) => h('li', {}, x.url ? h('a', { href: x.url, target: '_blank', rel: 'noopener' }, x.name) : x.name, x.owner ? ` — ${x.owner}` : '', x.note ? h('div', { class: 'sub' }, x.note) : '')))
    : h('p', { class: 'gap' }, 'None recorded yet — a gap. Add to data/components.json.'));
  const iss = issuesBy[c.id] || [];
  P.append(h('h3', {}, `Linked issues (${iss.length})`));
  P.append(iss.length
    ? h('ul', {}, iss.map((i) => h('li', {}, h('span', { class: `st ${i.state}` }, i.state), ' ', h('a', { href: i.url, target: '_blank', rel: 'noopener' }, `#${i.number} ${i.title}`))))
    : h('p', { class: 'gap' }, `No issues labelled component:${c.id}.`));
}

// ---- controls
document.getElementById('search').addEventListener('input', (e) => { state.q = e.target.value.trim().toLowerCase(); paint(); });
document.querySelectorAll('.seg button').forEach((b) => b.addEventListener('click', () => {
  state.mode = b.dataset.mode; document.querySelectorAll('.seg button').forEach((x) => x.classList.toggle('on', x === b)); paint();
}));
const gs = document.getElementById('group');
Object.entries(data.groups).forEach(([k, v]) => gs.append(h('option', { value: k }, v)));
gs.addEventListener('change', () => { state.group = gs.value; paint(); });
const chips = document.getElementById('rings');
data.rings.forEach((r) => {
  const b = h('button', { class: 'chip', style: `--c:${r.color}`, title: r.tagline }, r.label);
  b.addEventListener('click', () => { state.ring = state.ring === r.id ? '' : r.id; chips.querySelectorAll('.chip').forEach((x) => x.classList.toggle('on', x === b && state.ring)); paint(); });
  chips.append(b);
});
if (location.hash.length > 1) state.sel = location.hash.slice(1);
window.addEventListener('hashchange', () => { state.sel = location.hash.slice(1); renderPanel(); paint(); });
renderPanel(); paint();

// ---- journey strip (human perspective, from docs/journey.png)
const J = document.getElementById('journey');
journey.stages.forEach((st, i) => J.append(h('div', { class: 'stage' },
  h('div', { class: 'n' }, String(i + 1)), h('b', {}, st.label), h('p', {}, st.summary),
  h('div', { class: 'ex' }, h('i', {}, 'Examples spotted'),
    st.examples.length ? h('ul', {}, st.examples.map((e) => h('li', {}, e))) : h('span', { class: 'gap' }, ' none yet')),
  st.components?.length ? h('div', { class: 'links' }, st.components.map((id) => { const b = h('button', {}, ringLabel(id)); b.addEventListener('click', () => select(id)); return b; })) : '')));
const why = h('button', { class: 'whybtn', title: 'The human side of the journey' }, 'What we\u2019re playing for \u2192');
why.addEventListener('click', () => document.getElementById('why').showModal());
J.append(why);
document.getElementById('why').addEventListener('click', (e) => { if (e.target.id === 'why') e.target.close(); });
function ringLabel(id) { return data.components.find((c) => c.id === id)?.label ?? id; }
