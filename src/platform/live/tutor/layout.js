// Where things go on the whiteboard, and what each drawn thing is made of. Pure functions: a checked action (server/services/tutor/
// board.js) becomes a list of marks (sketchy paths from rough.js, and handwritten text), in the order they are drawn. The board is
// 1000 x 600: a title band, then 4 columns (A-D) by 3 rows (1-3).
import rough from 'roughjs';
import { drawingOf } from './doodles';

export const W = 1000, H = 600, TOP = 78;
const COLS = 'ABCD', CW = W / 4, CH = (H - TOP) / 3;
export const INK = '#2b2f3a', RED = '#c8423b', BLUE = '#3f5bd9', SOFT = '#667085';
export const FONT = "'Kalam', 'Comic Sans MS', 'Segoe Print', cursive";
const gen = rough.generator();

/** A stable number from a string, so the same item is always drawn the same way. */
export const seedOf = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 2147483647; return h || 1; };

/** The rectangle of a cell (or of it and the one to its right). */
export function cellRect(at, wide = false) {
  const c = COLS.indexOf(String(at || 'A1')[0].toUpperCase()), r = Number(String(at)[1]) - 1;
  const x = Math.max(0, c) * CW, y = TOP + Math.max(0, r) * CH;
  return { x, y, w: CW * (wide && c < 3 ? 2 : 1), h: CH };
}
const inset = (r, p) => ({ x: r.x + p, y: r.y + p, w: r.w - 2 * p, h: r.h - 2 * p });
const center = r => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

/** Words into lines of at most `max` characters (a word longer than that gets its own line). */
export function wrap(text, max) {
  const out = [];
  let line = '';
  for (const word of String(text || '').split(/\s+/).filter(Boolean)) {
    if (!line) line = word;
    else if ((`${line} ${word}`).length <= max) line = `${line} ${word}`;
    else { out.push(line); line = word; }
  }
  if (line) out.push(line);
  return out;
}
const charsFor = (width, size) => Math.max(4, Math.floor(width / (size * 0.52)));

const paths = (drawable, extra = {}) => gen.toPaths(drawable).map(p => ({ kind: 'path', d: p.d, stroke: p.stroke === 'none' ? null : p.stroke, width: p.strokeWidth, fill: p.fill && p.fill !== 'none' ? p.fill : null, ...extra }));
const opt = (seed, o = {}) => ({ seed, roughness: 1.1, bowing: 0.8, stroke: INK, strokeWidth: 2.2, ...o });
const textMark = (x, y, lines, size, o = {}) => ({ kind: 'text', x, y, lines, size, color: o.color || INK, anchor: o.anchor || 'middle', weight: o.weight || 400 });

/** On a small screen the board shrinks, so its writing is drawn bigger (and wrapped to fit). Set by the Board before drawing. */
let TS = 1;
export const setTextScale = v => { TS = v; };
export const textScale = () => TS;

/** A label under a thing: small capitals, centred. */
const labelMark = (r, label) => {
  if (!label) return [];
  const size = Math.round(15 * TS), lines = wrap(label.toUpperCase(), charsFor(r.w + 20, size)).slice(0, 2);
  return [textMark(r.x + r.w / 2, r.y + r.h - 4 - (lines.length - 1) * size * 1.15, lines, size, { color: INK, weight: 700 })];
};

/** The space a placed thing may use: its cell(s), less a margin. */
const areaOf = item => inset(cellRect(item.at, item.wide), 14);
/** A font size that fits `text` on one line in `width` if it can (between `min` and `max`). */
const fit = (text, width, max, min) => Math.max(min, Math.min(max, Math.floor(width / (Math.max(1, String(text).length) * 0.52))));
const doodleGeo = (r, labelH) => { const size = Math.min(r.w, r.h - labelH - 4); return { size, k: size / 100, ox: r.x + (r.w - size) / 2, oy: r.y + (r.h - labelH - size) / 2 }; };
const boxGeo = (item, r) => { const fs = Math.round(22 * TS); const lines = wrap(item.text, charsFor(r.w - 24, fs)).slice(0, 3); const bh = Math.min(r.h, 34 + lines.length * fs * 1.18); return { lines, bh, by: r.y + (r.h - bh) / 2, fs }; };
const textGeo = (item, r) => {
  const size = Math.round(TS * (item.type === 'equation' ? fit(item.text, (r.w - 16) / TS, item.wide ? 30 : 26, 16) : item.size === 'big' ? fit(item.text, r.w / TS, 34, 22) : fit(item.text, r.w / TS, 24, 17)));
  return { size, lines: wrap(item.text, charsFor(r.w, size)).slice(0, item.type === 'equation' ? 2 : 4) };
};

/** The rectangle a placed thing really covers on the board (for arrows, bubbles, rings and crosses), not its whole cell. */
export function boxOf(item) {
  const r = areaOf(item), labelH = item.label ? 22 : 0;
  switch (item.type) {
    case 'doodle': { const g = doodleGeo(r, labelH); return { x: g.ox + g.size * 0.08, y: g.oy, w: g.size * 0.84, h: g.size + labelH }; }
    case 'box': case 'circle': { const g = boxGeo(item, r); return { x: r.x + 6, y: g.by, w: r.w - 12, h: g.bh }; }
    case 'text': case 'equation': {
      const g = textGeo(item, r);
      const w = Math.min(r.w, Math.max(...g.lines.map(l => l.length), 1) * g.size * 0.52 + 12), h = g.lines.length * g.size * 1.2 + 8;
      return { x: r.x + (r.w - w) / 2, y: r.y + (r.h - h) / 2, w, h };
    }
    case 'flow': { const y1 = r.y + (r.h - labelH) / 2 - 18; return { x: r.x, y: y1 - 4, w: r.w, h: 44 + labelH }; }
    default: return r;
  }
}

/** The marks for one placed thing. */
export function marksFor(item) {
  const r = areaOf(item);
  const s = seedOf(item.id || item.type);
  const labelH = item.label ? 22 : 0;
  switch (item.type) {
    case 'doodle': {
      const parts = drawingOf(item.name);
      const { k, ox, oy, size } = doodleGeo(r, labelH);
      // its drawing is still on its way (or could not be loaded): a light ring where it goes, and the label
      if (!parts) return [...paths(gen.ellipse(ox + size / 2, oy + size / 2, size * 0.8, size * 0.8, opt(s, { stroke: '#c9cfdb', strokeWidth: 1.6, roughness: 1.4 }))), ...labelMark(r, item.label || String(item.name || '').replace(/_/g, ' '))];
      const marks = [];
      parts.forEach((p, i) => {
        const o = opt(s + i, { strokeWidth: 2.2 / k, roughness: 0.9, ...(p.fill ? { fill: p.fill, fillStyle: 'hachure', hachureGap: 7 / k, fillWeight: 1.4 / k, hachureAngle: -41 } : {}) });
        marks.push(...paths(gen.path(p.d, o), { transform: `translate(${ox.toFixed(1)} ${oy.toFixed(1)}) scale(${k.toFixed(3)})${p.transform ? ` ${p.transform}` : ''}` }));
      });
      return [...marks, ...labelMark(r, item.label)];
    }
    case 'box': case 'circle': {
      const { lines, bh, by, fs } = boxGeo(item, r);
      const shape = item.type === 'box'
        ? gen.rectangle(r.x + 6, by, r.w - 12, bh, opt(s, { stroke: BLUE, fill: '#eef2ff', fillStyle: 'hachure', hachureGap: 9 }))
        : gen.ellipse(r.x + r.w / 2, by + bh / 2, r.w - 8, bh + 18, opt(s, { stroke: BLUE }));
      return [...paths(shape), textMark(r.x + r.w / 2, by + bh / 2 - ((lines.length - 1) * fs * 1.18) / 2 + fs * 0.36, lines, fs, { weight: 700 })];
    }
    case 'text': {
      const { size, lines } = textGeo(item, r);
      return [textMark(r.x + r.w / 2, center(r).y - ((lines.length - 1) * size * 1.15) / 2 + size * 0.35, lines, size, { weight: item.size === 'big' ? 700 : 400 })];
    }
    case 'equation': {
      const { size, lines } = textGeo(item, r);
      return [textMark(r.x + r.w / 2, center(r).y - ((lines.length - 1) * size * 1.2) / 2 + size * 0.35, lines, size, { color: BLUE, weight: 700 }),
        ...paths(gen.line(r.x + 12, center(r).y + size * 0.6 + (lines.length - 1) * size * 0.6, r.x + r.w - 12, center(r).y + size * 0.6 + (lines.length - 1) * size * 0.6, opt(s, { stroke: BLUE, strokeWidth: 1.4, roughness: 1.6 })))];
    }
    case 'list': {
      const items = (item.items || []).slice(0, 7);
      const lh = Math.min(30, (r.h - 8) / items.length), fs = Math.round(Math.min(20 * TS, lh * 0.82));
      return items.flatMap((t, i) => {
        const y = r.y + 4 + i * lh + lh / 2 + fs * 0.3;
        return [...paths(gen.circle(r.x + 12, y - fs * 0.32, Math.max(5, fs * 0.35), opt(s + i, { fill: RED, fillStyle: 'solid', stroke: RED, strokeWidth: 1 }))), textMark(r.x + 26, y, [wrap(t, charsFor(r.w - 30, fs))[0] || ''], fs, { anchor: 'start' })];
      });
    }
    case 'flow': {
      const y1 = r.y + (r.h - labelH) / 2 - 18, y2 = y1 + 36, n = item.count || 6;
      const dots = Array.from({ length: n }, (_, i) => gen.circle(r.x + 14 + ((r.w - 28) * (i + 0.5)) / n, (y1 + y2) / 2 + (i % 2 ? 6 : -6), 10, opt(s + i, { stroke: RED, fill: RED, fillStyle: 'solid', strokeWidth: 1.2 })));
      return [...paths(gen.line(r.x, y1, r.x + r.w, y1, opt(s, { stroke: RED }))), ...paths(gen.line(r.x, y2, r.x + r.w, y2, opt(s + 1, { stroke: RED }))), ...dots.flatMap(d => paths(d)), ...labelMark(r, item.label)];
    }
    case 'pile': {
      const n = item.count || 10, d = 15, rows = [];
      let left = n, row = 0;
      while (left > 0) { const k = Math.max(1, Math.min(left, 5 - row)); rows.push(k); left -= k; row += 1; if (row > 4) break; }
      const base = r.y + r.h - labelH - 12, marks = [];
      rows.forEach((k, ri) => { for (let j = 0; j < k; j += 1) marks.push(...paths(gen.circle(r.x + r.w / 2 + (j - (k - 1) / 2) * d, base - ri * (d - 2), d - 2, opt(s + ri * 7 + j, { strokeWidth: 1.6 })))); });
      return [...marks, ...labelMark(r, item.label)];
    }
    case 'dots': {
      const n = item.count || 6;
      let z = s;
      const rnd = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
      const marks = Array.from({ length: n }, (_, i) => paths(gen.circle(r.x + 16 + rnd() * (r.w - 32), r.y + 12 + rnd() * (r.h - labelH - 30), 12, opt(s + i, { strokeWidth: 1.8 })))).flat();
      return [...marks, ...labelMark(r, item.label)];
    }
    case 'bars': {
      const v = item.values || [], max = Math.max(...v, 1), n = v.length, bw = (r.w - 16) / n;
      const baseY = r.y + r.h - 22 - labelH;
      return [
        ...paths(gen.line(r.x + 4, baseY, r.x + r.w - 4, baseY, opt(s))),
        ...v.flatMap((val, i) => { const h = Math.max(4, (val / max) * (baseY - r.y - 6)); return paths(gen.rectangle(r.x + 8 + i * bw + bw * 0.18, baseY - h, bw * 0.64, h, opt(s + i, { fill: i === v.indexOf(max) ? RED : BLUE, fillStyle: 'hachure', hachureGap: 6 }))); }),
        ...(item.labels || []).map((l, i) => textMark(r.x + 8 + i * bw + bw / 2, baseY + 18, [l], 14)),
        ...labelMark(r, item.label)
      ];
    }
    default: return [];
  }
}

/** Where a line from box `a` towards box `b` leaves `a`'s edge (with a small gap). */
function edgePoint(a, toward, gap = 6) {
  const c = center(a), dx = toward.x - c.x, dy = toward.y - c.y;
  const sx = dx ? (a.w / 2 + gap) / Math.abs(dx) : Infinity, sy = dy ? (a.h / 2 + gap) / Math.abs(dy) : Infinity;
  const t = Math.min(sx, sy);
  return { x: c.x + dx * t, y: c.y + dy * t };
}

/** The marks for something drawn on or between things already placed (`items`: id → placed action). */
export function linkMarks(link, items) {
  const s = seedOf(`${link.type}-${link.from || link.on}-${link.to || ''}-${link.text || ''}`);
  if (link.type === 'arrow') {
    const a = items.get(link.from), b = items.get(link.to);
    if (!a || !b) return [];
    const ra = boxOf(a), rb = boxOf(b);
    const p1 = edgePoint(ra, center(rb)), p2 = edgePoint(rb, center(ra));
    // a gentle bow, like a hand-drawn arrow, which also keeps it off things lying on the straight line
    const len = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
    const nx = -(p2.y - p1.y) / len, ny = (p2.x - p1.x) / len, bow = Math.min(40, len * 0.12) * (s % 2 ? 1 : -1);
    const mid = { x: (p1.x + p2.x) / 2 + nx * bow, y: (p1.y + p2.y) / 2 + ny * bow };
    const ang = Math.atan2(p2.y - mid.y, p2.x - mid.x), hl = 16;
    const h1 = { x: p2.x - hl * Math.cos(ang - 0.45), y: p2.y - hl * Math.sin(ang - 0.45) }, h2 = { x: p2.x - hl * Math.cos(ang + 0.45), y: p2.y - hl * Math.sin(ang + 0.45) };
    const o = opt(s, { strokeWidth: 2.2, roughness: 0.9 });
    // the label sits beside the bow, on its outer side
    const side = bow >= 0 ? 1 : -1;
    const lx = mid.x + nx * 16 * side, ly = mid.y + ny * 16 * side + 5;
    return [...paths(gen.curve([[p1.x, p1.y], [mid.x, mid.y], [p2.x, p2.y]], o)), ...paths(gen.linearPath([[h1.x, h1.y], [p2.x, p2.y], [h2.x, h2.y]], o)),
      ...(link.label ? [textMark(lx, ly, [link.label], Math.round(17 * TS), { color: RED, weight: 700 })] : [])];
  }
  const on = items.get(link.on);
  if (!on) return [];
  const r = boxOf(on);
  if (link.type === 'highlight') return paths(gen.ellipse(r.x + r.w / 2, r.y + r.h / 2, r.w + 18, r.h + 10, opt(s, { stroke: RED, strokeWidth: 2.6, roughness: 1.6 })));
  if (link.type === 'cross') return [...paths(gen.line(r.x, r.y, r.x + r.w, r.y + r.h, opt(s, { stroke: RED, strokeWidth: 3 }))), ...paths(gen.line(r.x + r.w, r.y, r.x, r.y + r.h, opt(s + 1, { stroke: RED, strokeWidth: 3 })))];
  if (link.type === 'bubble') {
    const fs = Math.round(19 * TS);
    const lines = wrap(link.text, Math.round(14 / Math.sqrt(TS))).slice(0, 2);
    const bw = Math.min(260, Math.max(...lines.map(l => l.length)) * fs * 0.62 + 34), bh = 22 + lines.length * fs * 1.25;
    // above and to the right of the thing, kept on the board
    // the first of above-right, above-left, right, left that covers nothing else on the board (else the one covering least)
    const others = [...items.values()].filter(it => it.id !== link.on).map(boxOf);
    const clampX = x => Math.min(W - bw - 6, Math.max(6, x)), clampY = y => Math.min(H - bh - 6, Math.max(TOP - 24, y));
    const spots = [[r.x + r.w * 0.6, r.y - bh * 0.7], [r.x + r.w * 0.4 - bw, r.y - bh * 0.7], [r.x + r.w + 6, r.y], [r.x - bw - 6, r.y]].map(([x, y]) => [clampX(x), clampY(y)]);
    const overlap = (x, y) => others.reduce((a, o) => a + Math.max(0, Math.min(x + bw, o.x + o.w) - Math.max(x, o.x)) * Math.max(0, Math.min(y + bh, o.y + o.h) - Math.max(y, o.y)), 0)
      + Math.max(0, Math.min(x + bw, r.x + r.w) - Math.max(x, r.x)) * Math.max(0, Math.min(y + bh, r.y + r.h) - Math.max(y, r.y)) * 0.5;
    const [bx, by] = spots.find(([x, y]) => overlap(x, y) === 0) || spots.reduce((best, sp) => (overlap(...sp) < overlap(...best) ? sp : best));
    // the tail: from the bubble's edge facing the thing, to a point near the thing's top
    const bc = { x: bx + bw / 2, y: by + bh / 2 };
    const tip = { x: Math.max(r.x + 8, Math.min(r.x + r.w - 8, bc.x)), y: r.y + Math.min(24, r.h * 0.2) };
    const inside = tip.x > bx && tip.x < bx + bw && tip.y > by && tip.y < by + bh;
    const base = edgePoint({ x: bx, y: by, w: bw, h: bh }, tip, -2);
    const len = Math.hypot(tip.x - base.x, tip.y - base.y) || 1, px = -(tip.y - base.y) / len * 8, py = (tip.x - base.x) / len * 8;
    return [...paths(gen.rectangle(bx, by, bw, bh, opt(s, { stroke: BLUE, fill: '#ffffff', fillStyle: 'solid', strokeWidth: 2 }))),
      ...(inside ? [] : paths(gen.linearPath([[base.x + px, base.y + py], [tip.x, tip.y], [base.x - px, base.y - py]], opt(s + 1, { stroke: BLUE, strokeWidth: 2 })))),
      textMark(bx + bw / 2, by + 11 + fs, lines, fs, { color: BLUE, weight: 700 })];
  }
  return [];
}

/** The title band: the scene's title in handwriting, underlined in red. */
export function titleMarks(title, seed = 1) {
  const fs = Math.min(40, Math.round(28 * TS)), t = String(title || '').slice(0, 60), w = Math.min(W - 60, t.length * fs * 0.54 + 20);
  return [textMark(30, 30 + fs * 0.6, [t], fs, { anchor: 'start', weight: 700 }), ...paths(gen.line(28, 44 + fs * 0.6, 28 + w, 46 + fs * 0.6, opt(seed, { stroke: RED, strokeWidth: 2.4, roughness: 1.4 })))];
}
