// Geometry for the nested, left-tangent circles of the whiteboard.
export const RADII = [150, 275, 410, 545, 680];
export const X0 = 20;
const CY = 700;
export const VIEW = { w: 1420, h: 1400 };
const rad = (d) => (d * Math.PI) / 180;
export const center = (i) => ({ x: X0 + RADII[i], y: CY });

// Place n nodes inside the crescent between ring i-1 and ring i (ring 0 = full disc).
export function layoutRing(i, n) {
  const c = center(i), R = RADII[i];
  const nodes = [];
  if (i === 0) {
    const gap = Math.min(70, (R * 1.5) / Math.max(n, 1));
    for (let k = 0; k < n; k++) nodes.push({ x: c.x + 5, y: c.y + (k - (n - 1) / 2) * gap, w: 190, h: 52 });
    return nodes;
  }
  const p = center(i - 1), r = RADII[i - 1];
  const span = i >= 4 ? 78 : 70;
  for (let k = 0; k < n; k++) {
    const th = rad(n === 1 ? 0 : -span + (2 * span * k) / (n - 1));
    const dx = Math.cos(th), dy = Math.sin(th);
    // ray from ring-i centre; intersect with ring i-1 circle (far side) -> t2
    const fx = c.x - p.x, fy = c.y - p.y;
    const b = fx * dx + fy * dy, cc = fx * fx + fy * fy - r * r;
    const disc = b * b - cc;
    const tIn = disc > 0 ? -b + Math.sqrt(disc) : 0;
    const tOut = R;
    const thick = tOut - tIn;
    const mid = (tIn + tOut) / 2;
    const w = Math.max(100, Math.min(190, thick - 16));
    nodes.push({ x: c.x + dx * mid, y: c.y + dy * mid, w, h: 46 });
  }
  const gaps = nodes.slice(1).map((p, j) => p.y - nodes[j].y);
  const h = Math.max(26, Math.min(46, Math.min(...gaps, 99) - 4));
  nodes.forEach((p) => { p.h = h; });
  return nodes;
}

export function wrap(label, w) {
  const max = Math.max(10, Math.floor(w / 6.4));
  const words = label.split(' '), lines = [];
  let cur = '';
  for (const wd of words) {
    if ((cur + ' ' + wd).trim().length > max && cur) { lines.push(cur); cur = wd; } else cur = (cur + ' ' + wd).trim();
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
}
