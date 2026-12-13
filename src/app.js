import { RADII, VIEW, center, layoutRing, wrap, configure } from './ring-layout.js';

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
const MCOL = ['#b8b8b8', '#f5a623', '#3d9be9', '#2e9e4f']; // status stamp: unassessed, prototype, pilot, production
const POSTIT = { 'ai-ml': '#eaf47a', 'deep-learning': '#cfe96b', 'gen-ai': '#ffe66b', 'ai-agents': '#ffcf5e', 'agentic-ai': '#a9d2f5' };
const WCOL = ['#b8b8b8', '#f5a623', '#ef7d22', '#d9480f'];
const tilt = (id) => { let s = 0; for (const ch of id) s = (s * 31 + ch.charCodeAt(0)) % 997; return ((s % 50) - 25) / 10; };
const GCOL = ['#2e9e4f', '#f5a623', '#ef7d22', '#d9480f']; // gap = target - maturity
const state = { view: 'wall', mode: 'maturity', ring: '', group: '', q: '', sel: null, step: 0, stage: null };

const issuesBy = {};
for (const i of issueData.issues) for (const id of i.components) (issuesBy[id] ||= []).push(i);
const openCount = (id) => (issuesBy[id] || []).filter((i) => i.state === 'open').length;
const ringOf = Object.fromEntries(data.rings.map((r) => [r.id, r]));
const isShown = (r) => r.show !== false;
const live = data.components.filter((c) => isShown(ringOf[c.ring]));
const targetOf = (c) => c.target ?? 3;
const gapOf = (c) => Math.max(0, targetOf(c) - c.maturity);
const compById = Object.fromEntries(data.components.map((c) => [c.id, c]));
// repo base for "new issue" links, taken from the synced issue URLs (works for github.com and GHES)
const repoBase = issueData.repo || (issueData.issues[0]?.url.match(/^(.*?)\/issues\/\d+/) || [])[1] || '';
const newIssueUrl = (c) => repoBase ? `${repoBase}/issues/new?labels=${encodeURIComponent('component:' + c.id)}&title=${encodeURIComponent(c.label + ': ')}` : '';

// ---- journey readiness: which stage are we in, and what should we do next
const stages = journey.stages.map((st) => {
  const need = st.need ?? 2, cs = (st.components || []).map((id) => compById[id]).filter(Boolean);
  const pct = cs.length ? cs.reduce((s, c) => s + Math.min(c.maturity, need) / need, 0) / cs.length : 1;
  return { st, cs, need, pct, done: pct >= 1 };
});
const firstOpen = stages.findIndex((s) => !s.done), curIdx = firstOpen < 0 ? stages.length - 1 : firstOpen, cur = stages[curIdx];
const scored = stages.filter((s) => s.cs.length);
const overall = scored.length ? Math.round((scored.reduce((s, x) => s + x.pct, 0) / scored.length) * 100) : 0;
function bets() {
  const inCur = new Set(cur ? cur.cs.filter((c) => c.maturity < cur.need).map((c) => c.id) : []);
  const next = new Set(stages[curIdx + 1]?.cs.map((c) => c.id) || []);
  return live.filter((c) => gapOf(c) > 0).map((c) => {
    const why = [`${gapOf(c)} step${gapOf(c) > 1 ? 's' : ''} to target`];
    let s = gapOf(c) * 2;
    if (!openCount(c.id)) { s += 1; why.push('no open work'); }
    if (inCur.has(c.id)) { s += 4; why.push('holds up the current stage'); } else if (next.has(c.id)) { s += 1; why.push('next stage'); }
    return { c, s, why: why.join(', ') };
  }).sort((x, y) => y.s - x.s || x.c.label.localeCompare(y.c.label)).slice(0, 3);
}

function fillFor(c) {
  if (state.mode === 'gap') return GCOL[Math.min(3, gapOf(c))];
  if (state.mode === 'maturity') return MCOL[c.maturity] ?? MCOL[0];
  return WCOL[Math.min(3, openCount(c.id))];
}
function visible(c) {
  if (state.ring && c.ring !== state.ring) return false;
  if (state.group && c.group !== state.group) return false;
  if (state.q && !c.label.toLowerCase().includes(state.q)) return false;
  if (state.stage != null && !stages[state.stage].cs.includes(c)) return false;
  return true;
}

// ---- diagram
const rings = data.rings.filter(isShown);
configure(rings.length);
const svg = el('svg', { viewBox: `0 0 ${VIEW.w} ${VIEW.h}`, role: 'img', preserveAspectRatio: 'xMidYMid meet' });
const ringBounds = {};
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
  ringBounds[r.id] = pos.reduce((b, p) => ({ x0: Math.min(b.x0, p.x - p.w / 2), y0: Math.min(b.y0, p.y - p.h / 2), x1: Math.max(b.x1, p.x + p.w / 2), y1: Math.max(b.y1, p.y + p.h / 2) }), { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 });
  comps.forEach((c, k) => {
    const p = pos[k];
    const g = el('g', { class: 'node', tabindex: 0, role: 'button', 'aria-label': c.label, 'data-id': c.id, transform: `translate(${p.x - p.w / 2},${p.y - p.h / 2}) rotate(${tilt(c.id)} ${p.w / 2} ${p.h / 2})` });
    g.append(el('rect', { width: p.w, height: p.h, rx: 2, fill: POSTIT[r.id], stroke: 'rgba(0,0,0,.2)' }));
    g.append(el('path', { d: `M${p.w - 11},${p.h} L${p.w},${p.h - 11} L${p.w},${p.h} Z`, class: 'fold' }));
    g.append(el('circle', { class: 'stamp', cx: 9, cy: p.h - 8, r: 5.5 }));
    const lines = wrap(c.label, p.w).slice(0, p.h < 40 ? 2 : 3), lh = 15.5, y0 = p.h / 2 - ((lines.length - 1) * lh) / 2 + 4;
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

// ---- zoom / pan (readable on small screens and projectors)
const dia = document.getElementById('diagram');
let vb = { x: 0, y: 0, w: VIEW.w, h: VIEW.h };
const applyVB = () => svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
let lastFit = [{ x0: 0, y0: 0, x1: VIEW.w, y1: VIEW.h }, 0];
function fitBox(b, pad = 30) { // expand box to the container's aspect ratio, centred
  lastFit = [b, pad];
  const r = dia.getBoundingClientRect(); if (!r.width || !r.height) return;
  const asp = r.width / r.height;
  let w = b.x1 - b.x0 + pad * 2, hh = b.y1 - b.y0 + pad * 2;
  if (w / hh < asp) w = hh * asp; else hh = w / asp;
  vb = { x: (b.x0 + b.x1) / 2 - w / 2, y: (b.y0 + b.y1) / 2 - hh / 2, w, h: hh }; applyVB();
}
const fitAll = () => fitBox({ x0: 0, y0: 0, x1: VIEW.w, y1: VIEW.h }, 0);
function zoomBy(f, cx, cy) {
  const r = dia.getBoundingClientRect();
  const px = cx == null ? 0.5 : (cx - r.left) / r.width, py = cy == null ? 0.5 : (cy - r.top) / r.height;
  const w = Math.min(VIEW.w * 1.2, Math.max(260, vb.w * f)), k = w / vb.w;
  vb = { x: vb.x + (vb.w - w) * px, y: vb.y + (vb.h - vb.h * k) * py, w, h: vb.h * k }; applyVB();
}
document.getElementById('zin').addEventListener('click', () => zoomBy(0.7));
document.getElementById('zout').addEventListener('click', () => zoomBy(1 / 0.7));
document.getElementById('zfit').addEventListener('click', () => { state.ring = ''; state.step = 0; syncChips(); paint(); fitAll(); });
dia.addEventListener('wheel', (e) => { e.preventDefault(); zoomBy(e.deltaY > 0 ? 1.15 : 0.87, e.clientX, e.clientY); }, { passive: false });
let drag = null, moved = false;
dia.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, vx: vb.x, vy: vb.y }; moved = false; });
window.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const r = dia.getBoundingClientRect(), s = vb.w / r.width, dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (Math.abs(dx) + Math.abs(dy) > 5) { moved = true; dia.classList.add('grab'); }
  if (moved) { vb.x = drag.vx - dx * s; vb.y = drag.vy - dy * s; applyVB(); }
});
window.addEventListener('pointerup', () => { drag = null; dia.classList.remove('grab'); });
dia.addEventListener('click', (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
window.addEventListener('resize', () => fitBox(...lastFit));

function paint() {
  for (const c of live) {
    const g = nodeEls[c.id], n = openCount(c.id);
    g.querySelector('.stamp').setAttribute('fill', fillFor(c));
    g.classList.toggle('dim', !visible(c));
    g.classList.toggle('sel', state.sel === c.id);
    const b = g.querySelector('.badge');
    b.style.display = n ? '' : 'none';
    b.querySelector('text').textContent = n;
  }
  for (const c of live) {
    const w = wallEls[c.id], n = openCount(c.id);
    w.querySelector('.stamp').style.background = fillFor(c);
    w.classList.toggle('dim', !visible(c));
    w.classList.toggle('sel', state.sel === c.id);
    const b = w.querySelector('.cnt'); b.hidden = !n; b.textContent = n;
  }
  wallEl.style.gridTemplateColumns = state.ring ? '1fr' : wallCols;
  wallEl.classList.toggle('solo', !!state.ring);
  wallEl.querySelectorAll('.wcol').forEach((col) => {
    col.hidden = !!state.ring && col.dataset.ring !== state.ring;
    const k = col.querySelectorAll('.note').length;
    col.style.setProperty('--n', state.ring ? Math.min(4, Math.max(2, Math.ceil(k / 6))) : (k > 8 ? 2 : 1));
  });
  document.querySelectorAll('#ready .rp').forEach((b, i) => b.classList.toggle('on', state.stage === i));
  const L = document.getElementById('legend'); L.replaceChildren();
  const items = state.mode === 'maturity'
    ? MATURITY.map((m, i) => [MCOL[i], m]) : state.mode === 'gap' ? [[GCOL[0], 'at target'], [GCOL[1], '1 step to go'], [GCOL[2], '2 steps'], [GCOL[3], '3 steps']] : [[WCOL[0], '0 open issues'], [WCOL[1], '1 open'], [WCOL[2], '2 open'], [WCOL[3], '3+ open']];
  items.forEach(([c, t]) => L.append(h('span', { class: 'lg' }, h('i', { style: `background:${c}` }), t)));
  const gaps = live.filter((c) => c.expressions.length === 0).length;
  L.append(h('span', { class: 'lg stat' }, `${live.length} components · ${gaps} with no operational expression · ${issueData.issues.filter((i) => i.state === 'open' && i.components.some((id) => ringOf[data.components.find((c) => c.id === id)?.ring] && isShown(ringOf[data.components.find((c) => c.id === id).ring]))).length} open issues`));
}


// ---- wall view: the same post-its as a board, one column per ring (big, readable text)
const wallEl = document.getElementById('wall'), wallEls = {};
const gOrder = ['foundation', 'creation', 'outputs', 'core-systems', 'capabilities', 'management', 'governance'];
data.rings.filter(isShown).forEach((r) => {
  const comps = data.components.filter((c) => c.ring === r.id).sort((x, y) => gOrder.indexOf(x.group) - gOrder.indexOf(y.group));
  const col = h('section', { class: 'wcol', 'data-ring': r.id, style: `--ring:${r.color}; --n:${comps.length > 8 ? 2 : 1}` },
    h('header', {}, h('b', {}, r.label), h('span', {}, r.tagline)));
  const list = h('div', { class: 'wlist' });
  comps.forEach((c) => {
    const n = h('button', { class: 'note', style: `background:${POSTIT[r.id]}; --t:${tilt(c.id)}deg`, 'data-id': c.id },
      h('i', { class: 'stamp' }), c.label, h('em', { class: 'cnt', hidden: '' }));
    n.addEventListener('click', () => select(c.id));
    list.append(n); wallEls[c.id] = n;
  });
  col.append(list); wallEl.append(col);
});
const wallCols = data.rings.filter(isShown).map((r) => { const k = data.components.filter((c) => c.ring === r.id).length; return (k > 8 ? 2 : 1) + 'fr'; }).join(' ');
wallEl.style.gridTemplateColumns = wallCols;
function setView(v) {
  state.view = v;
  document.getElementById('diagram').hidden = v !== 'diagram';
  wallEl.hidden = v !== 'wall';
  document.querySelector('.zoom').style.display = v === 'diagram' ? '' : 'none';
  document.querySelectorAll('.viewseg button').forEach((b) => b.classList.toggle('on', b.dataset.view === v));
  if (v === 'diagram') requestAnimationFrame(() => fitBox(...lastFit));
}
document.querySelectorAll('.viewseg button').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));

// ---- panel
function select(id) { state.sel = id; history.replaceState(null, '', '#' + id); renderPanel(); paint(); }
function closePanel() { state.sel = null; history.replaceState(null, '', location.pathname + location.search); renderPanel(); paint(); }
function renderPanel() {
  const P = document.getElementById('panel'); P.replaceChildren();
  const c = data.components.find((x) => x.id === state.sel);
  document.body.classList.toggle('panel-open', !!c);
  if (!c) { P.append(h('p', { class: 'hint' }, 'Click a component to see its operational expressions and linked work.')); return; }
  const r = ringOf[c.ring];
  const x = h('button', { class: 'pclose', 'aria-label': 'Close details' }, '\u00d7'); x.addEventListener('click', closePanel);
  P.append(x,
    h('div', { class: 'tag', style: `color:${r.color}` }, `${r.label} · ${data.groups[c.group]}`),
    h('h2', {}, c.label),
    h('p', { class: 'mat' }, `Maturity: ${MATURITY[c.maturity]}`, gapOf(c) ? ` \u2192 target ${MATURITY[targetOf(c)]}` : ' (on target)'),
    h('div', { class: 'steps', title: 'filled = current maturity, ring = target' }, MATURITY.map((m, i) => h('span', { class: `s${i <= c.maturity && i > 0 ? ' on' : ''}${i === targetOf(c) ? ' tg' : ''}`, title: m }, String(i)))),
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
  const nu = newIssueUrl(c);
  if (nu) P.append(h('a', { class: 'newissue', href: nu, target: '_blank', rel: 'noopener' }, '+ New issue for this component'));
}

// ---- controls
document.getElementById('search').addEventListener('input', (e) => { state.q = e.target.value.trim().toLowerCase(); paint(); });
document.querySelectorAll('.seg:not(.viewseg) button').forEach((b) => b.addEventListener('click', () => {
  state.mode = b.dataset.mode; document.querySelectorAll('.seg:not(.viewseg) button').forEach((x) => x.classList.toggle('on', x === b)); paint();
}));
const gs = document.getElementById('group');
const liveGroups = new Set(live.map((c) => c.group));
Object.entries(data.groups).filter(([k]) => liveGroups.has(k)).sort((x, y) => gOrder.indexOf(x[0]) - gOrder.indexOf(y[0])).forEach(([k, v]) => gs.append(h('option', { value: k }, v)));
gs.addEventListener('change', () => { state.group = gs.value; paint(); });
const chips = document.getElementById('rings');
const syncChips = () => chips.querySelectorAll('.chip').forEach((x) => x.classList.toggle('on', (x.dataset.ring || '') === state.ring));
const allChip = h('button', { class: 'chip on', style: '--c:#444', 'data-ring': '', title: 'Show every ring' }, 'All');
allChip.addEventListener('click', () => { state.ring = ''; state.step = 0; syncChips(); paint(); if (state.view === 'diagram') fitAll(); });
chips.append(allChip);
data.rings.filter(isShown).forEach((r) => {
  const b = h('button', { class: 'chip', style: `--c:${r.color}`, title: r.tagline, 'data-ring': r.id }, r.label);
  b.addEventListener('click', () => {
    const same = state.ring === r.id;
    if (state.view === 'wall') { state.ring = same ? '' : r.id; state.step = 0; syncChips(); paint(); return; } // simple toggle
    const bb = ringBounds[r.id], tall = bb.y1 - bb.y0 > 480;
    const steps = tall ? 3 : 2; // Map: tall rings: top half -> bottom half -> reset; short rings: zoom -> reset
    state.step = same ? (state.step + 1) % steps : 0;
    state.ring = same && state.step === 0 ? '' : r.id;
    syncChips(); paint();
    if (!state.ring) return fitAll();
    if (!tall) return fitBox(bb, 40);
    const m = bb.y0 + (bb.y1 - bb.y0) * 0.5;
    fitBox(state.step === 0 ? { ...bb, y1: m + 20 } : { ...bb, y0: m - 20 }, 30);
  });
  chips.append(b);
});
if (location.hash.length > 1) state.sel = location.hash.slice(1);
window.addEventListener('hashchange', () => { state.sel = location.hash.slice(1); renderPanel(); paint(); });
renderPanel(); paint();

// ---- journey strip (human perspective, from docs/journey.jpg)
const J = document.getElementById('journey');
journey.stages.forEach((st, i) => J.append(h('div', { class: 'stage' },
  h('div', { class: 'n' }, String(i + 1)), h('b', {}, st.label), h('p', {}, st.summary),
  st.components?.length ? h('div', { class: 'links' }, st.components.map((id) => { const b = h('button', {}, ringLabel(id)); b.addEventListener('click', () => select(id)); return b; })) : '')));
const why = h('button', { class: 'whybtn', title: 'The human side of the journey' }, 'What we\u2019re playing for \u2192');
why.addEventListener('click', () => document.getElementById('why').showModal());
J.append(why);
document.getElementById('why').addEventListener('click', (e) => { if (e.target.id === 'why') e.target.close(); });
function ringLabel(id) { return data.components.find((c) => c.id === id)?.label ?? id; }

const R = document.getElementById('ready');
R.append(h('div', { class: 'rtxt' }, h('b', {}, `Stage ${curIdx + 1} of ${stages.length}`), ` \u00b7 ${cur.st.label}`, h('span', {}, `${overall}% of the way to ${stages[stages.length - 1].st.label}`)));
const pills = h('div', { class: 'rpills' });
stages.forEach((s, i) => {
  const b = h('button', { class: `rp ${s.done ? 'done' : i === curIdx ? 'cur' : ''}`, style: `--p:${Math.round(s.pct * 100)}%`, title: `${s.st.label}: ${Math.round(s.pct * 100)}%. Click to show its components` }, s.st.label);
  b.addEventListener('click', () => { state.stage = state.stage === i ? null : i; paint(); });
  pills.append(b);
});
R.append(pills);
const bs = bets();
if (bs.length) {
  const bw = h('div', { class: 'bets' }, h('span', {}, 'Next best bets'));
  bs.forEach(({ c, why }) => { const b = h('button', { title: why }, c.label); b.addEventListener('click', () => select(c.id)); bw.append(b); });
  R.append(bw);
}
const jt = document.getElementById('jtoggle');
jt.addEventListener('click', () => { const on = J.classList.toggle('show'); jt.setAttribute('aria-expanded', on); jt.classList.toggle('on', on); requestAnimationFrame(fitAll); });
requestAnimationFrame(fitAll);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { const d = document.getElementById('why'); if (d.open) d.close(); else if (state.sel) closePanel(); } });

setView(state.view);
