// Builds the whiteboard tutor's doodle library: npm run doodles
//
// Reads the drawings made by hand (src/platform/live/tutor/doodles.hand.js), the Tabler Icons (MIT) chosen by subject
// (scripts/doodle-list.mjs and doodle-more.mjs) and the words for each (scripts/doodle-words.mjs), and writes:
//
//   ../server/services/tutor/doodles.json        the index the server's picture finder loads: every doodle's id, subject, words,
//                                                Tabler's search tags and the pack holding its drawing (no drawings)
//   src/platform/live/tutor/doodles.core.js      the icon drawings shipped inside the app (the most used ones)
//   public/doodles/<pack>.<hash>.json            every icon drawing, about 100 to a file, grouped by subject; a file's name
//                                                changes whenever its contents do, so browsers may keep it for good
//   public/doodles/files.json                    the files of this build and the one before (older files are removed)
//
// It stops, changing nothing, when a name is bad or used twice, an icon does not exist, two names share one icon, a name has no
// words or subject, or two drawings are near copies of each other (compared as small pictures; see SAME_OK).
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { SUBJECTS as BATCH1 } from './doodle-list.mjs';
import { SUBJECTS as BATCH2 } from './doodle-more.mjs';
import { HAND, WORDS, CORE } from './doodle-words.mjs';
import { HAND_DOODLES } from '../src/platform/live/tutor/doodles.hand.js';

const require = createRequire(import.meta.url);
const svgpath = require('svgpath');
const NODES = require('@tabler/icons/tabler-nodes-outline.json');
const META = require('@tabler/icons/icons.json');
const VERSION = require('@tabler/icons/package.json').version;
const here = path.dirname(fileURLToPath(import.meta.url));
const NAME = /^[a-z][a-z0-9_]{1,30}$/;
const ORDER = ['Body and health', 'Nature and living things', 'Space and weather', 'Physics and electricity', 'Maths', 'Charts and data', 'Computers and technology',
  'Transport and places', 'Food and home', 'Money and work', 'Learning and school', 'People and feelings', 'Sports and games'];
const SLUG = s => s.toLowerCase().split(/\s+/)[0].replace(/[^a-z]/g, '');
const PACK_SIZE = 100, CORE_SIZE = 200, SHADE = '#9aa4b8';
// drawings alike as small pictures that are still different things (checked by eye)
const SAME_OK = new Set(['person+person_happy', 'clipboard+doctor_checklist', 'focus+shape_circle', 'focus+neutral', 'focus+percent_100', 'circuit_diode+circuit_zener_diode',
  'neutral+shape_circle', 'percent_100+shape_circle', 'neutral+smile', 'kid+smile', 'smile+wink', 'neutral+sad', 'neutral+percent_100', 'annoyed+neutral',
  'blank_face+neutral', 'x_minus_y+x_plus_y']);
const words = s => String(s || '').split(',').map(w => w.trim().toLowerCase()).filter(Boolean);
const sha = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 10);

const problems = [];
const entries = [];
const seen = new Map();

// ── the hand-drawn doodles ──────────────────────────────
for (const [id, parts] of Object.entries(HAND_DOODLES)) {
  const h = HAND[id];
  if (!h) { problems.push(`hand-drawn "${id}" has no subject and words in doodle-words.mjs`); continue; }
  if (!ORDER.includes(h[0])) problems.push(`hand-drawn "${id}": unknown subject "${h[0]}"`);
  seen.set(id, 'hand-drawn');
  entries.push({ id, subject: h[0], style: 'hand', words: words(h[1]), tags: [], d: parts.map(p => p.d).join(' ') });
}
Object.keys(HAND).filter(id => !HAND_DOODLES[id]).forEach(id => problems.push(`doodle-words.mjs has words for "${id}", which is not drawn by hand`));

// ── the icons, both batches ─────────────────────────────
const iconUsed = new Map();
for (const [batch, subjects] of [['doodle-list', BATCH1], ['doodle-more', BATCH2]]) {
  for (const [subject, list] of Object.entries(subjects)) {
    if (!ORDER.includes(subject)) problems.push(`${batch}: unknown subject "${subject}"`);
    for (const [id, icon] of Object.entries(list)) {
      if (!NAME.test(id)) problems.push(`bad name "${id}"`);
      if (seen.has(id)) { problems.push(`"${id}" is used twice (${seen.get(id)} and ${subject})`); continue; }
      seen.set(id, subject);
      const nodes = NODES[icon];
      if (!nodes) { problems.push(`no Tabler icon "${icon}" (for ${id})`); continue; }
      if (iconUsed.has(icon)) { problems.push(`"${id}" and "${iconUsed.get(icon)}" are the same drawing (${icon})`); continue; }
      iconUsed.set(icon, id);
      const scaled = list => svgpath(list.map(([, a]) => a.d).join(' ')).scale(100 / 24).round(1).toString();
      const paths = nodes.filter(([tag, a]) => tag === 'path' && a.d);
      // solid shapes (a pie's slice, a filled circle) are drawn shaded; tiny filled dots stay plain lines
      const dot = d => { const m = /^M[\d.]+ [\d.]+a(\d*\.?\d+) /.exec(d); return Boolean(m) && Number(m[1]) <= 1.5; };
      const solid = ([, a]) => a.stroke === 'none' || (a.fill && a.fill !== 'none' && !dot(a.d));
      const d = scaled(paths.filter(p => !solid(p)));
      const fill = paths.some(solid) ? scaled(paths.filter(solid)) : null;
      const meta = META[icon] || {};
      const tags = [...new Set([icon.replace(/-/g, ' '), ...(meta.tags || []).map(t => String(t).toLowerCase().replace(/-/g, ' '))])];
      entries.push({ id, subject, style: 'icon', icon, words: [id.replace(/_/g, ' '), ...words(WORDS[id])], tags, d: fill ? `${d} ${fill}` : d, parts: fill ? [...(d ? [{ d }] : []), { d: fill, fill: SHADE }] : null, plain: d });
    }
  }
}
Object.keys(WORDS).filter(id => !seen.has(id) || seen.get(id) === 'hand-drawn').forEach(id => problems.push(`doodle-words.mjs WORDS has "${id}", which is not an icon doodle`));
CORE.filter(id => !entries.some(e => e.id === id && e.style === 'icon')).forEach(id => problems.push(`CORE names "${id}", which is not an icon doodle`));

// ── near copies: every drawing as a 32 x 32 picture of its lines, compared with every other ──
const G = 48;
function picture(d) {
  const bits = Array.from({ length: G }, () => new Uint32Array(2));
  const dot = (x, y) => { const i = Math.floor((x / 100) * G), j = Math.floor((y / 100) * G); if (i >= 0 && i < G && j >= 0 && j < G) bits[j][i >> 5] |= 1 << (i & 31); };
  const line = (x0, y0, x1, y1) => { const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 1.5)); for (let k = 0; k <= n; k += 1) dot(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n); };
  let sx = 0, sy = 0;
  svgpath(d).abs().unarc().unshort().iterate((s, _i, x, y) => {
    const c = s[0];
    if (c === 'M') { sx = s[1]; sy = s[2]; dot(sx, sy); }
    else if (c === 'L') line(x, y, s[1], s[2]);
    else if (c === 'H') line(x, y, s[1], y);
    else if (c === 'V') line(x, y, x, s[1]);
    else if (c === 'Z') line(x, y, sx, sy);
    else if (c === 'C' || c === 'Q') {
      const pts = c === 'C' ? [[x, y], [s[1], s[2]], [s[3], s[4]], [s[5], s[6]]] : [[x, y], [s[1], s[2]], [s[3], s[4]]];
      let px = x, py = y;
      for (let k = 1; k <= 16; k += 1) {
        const t = k / 16;
        let q = pts;
        while (q.length > 1) q = q.slice(1).map((p, m) => [q[m][0] + (p[0] - q[m][0]) * t, q[m][1] + (p[1] - q[m][1]) * t]);
        line(px, py, q[0][0], q[0][1]); [px, py] = q[0];
      }
    }
  });
  return bits;
}
const ones = v => { let n = 0; for (let x = v >>> 0; x; x &= x - 1) n += 1; return n; };
const pics = entries.map(e => ({ id: e.id, bits: picture(e.d) }));
for (let a = 0; a < pics.length; a += 1) {
  for (let b = a + 1; b < pics.length; b += 1) {
    let both = 0, either = 0;
    for (let r = 0; r < G; r += 1) for (let w = 0; w < 2; w += 1) { both += ones(pics[a].bits[r][w] & pics[b].bits[r][w]); either += ones(pics[a].bits[r][w] | pics[b].bits[r][w]); }
    const pair = [pics[a].id, pics[b].id].sort().join('+');
    // alike when they share nearly all their lines and differ in only a few small spots (a face's outline alone does not count)
    if (either && both / either >= 0.9 && either - both <= 14 && !SAME_OK.has(pair)) problems.push(`"${pics[a].id}" and "${pics[b].id}" look the same (${Math.round((both / either) * 100)}% alike); drop one or add "${pair}" to SAME_OK`);
  }
}
if (problems.length) { console.error(`Nothing written:\n  ${problems.join('\n  ')}`); process.exit(1); }

// ── packs: icon drawings by subject, about 100 to a file ─
const icons = entries.filter(e => e.style === 'icon');
const packs = [];
for (const subject of ORDER) {
  const list = icons.filter(e => e.subject === subject);
  for (let k = 0; k < list.length; k += PACK_SIZE) {
    const part = list.slice(k, k + PACK_SIZE);
    const body = JSON.stringify(Object.fromEntries(part.map(e => [e.id, e.parts || e.plain])));
    const name = `${SLUG(subject)}-${k / PACK_SIZE + 1}.${sha(body)}`;
    part.forEach(e => { e.pack = name; });
    packs.push({ name, body });
  }
}

// ── the core: shipped inside the app ────────────────────
const usageFile = path.join(here, 'doodle-usage.json');
let coreIds = CORE, coreFrom = 'doodle-words.mjs CORE';
if (fs.existsSync(usageFile)) {
  const uses = JSON.parse(fs.readFileSync(usageFile, 'utf8')).uses || {};
  const ranked = icons.filter(e => uses[e.id] > 0).sort((a, b) => uses[b.id] - uses[a.id]).slice(0, CORE_SIZE).map(e => e.id);
  if (ranked.length >= 50) { coreIds = ranked; coreFrom = `the ${ranked.length} most used (scripts/doodle-usage.json)`; }
}
const core = new Set(coreIds);

// ── write ───────────────────────────────────────────────
const index = { source: `Tabler Icons ${VERSION} (MIT) and hand-drawn`, total: entries.length, subjects: ORDER,
  doodles: entries.map(e => ({ id: e.id, subject: e.subject, style: e.style, ...(e.pack ? { pack: e.pack } : {}), ...(core.has(e.id) ? { core: true } : {}), words: [...new Set(e.words)], ...(e.tags.length ? { tags: e.tags } : {}) })) };
index.version = sha(JSON.stringify(index) + packs.map(p => p.name).join());

const licence = fs.readFileSync(path.join(here, '../node_modules/@tabler/icons/LICENSE'), 'utf8').trim().split('\n').map(l => `// ${l}`.trimEnd()).join('\n');
fs.writeFileSync(path.join(here, '../src/platform/live/tutor/doodles.core.js'), `// Written by scripts/build-doodles.mjs; do not edit by hand. The icon doodles shipped inside the app: ${coreFrom}.
// Every other icon loads from /doodles/ when a lesson needs it (doodles.js). Line drawings in a 100 x 100 box, made sketchy by
// rough.js when drawn. From Tabler Icons ${VERSION}:
//
${licence}

export const LIBRARY_VERSION = '${index.version}';
export const CORE_DOODLES = {
${icons.filter(e => core.has(e.id)).map(e => `  ${e.id}: ${JSON.stringify(e.parts || [{ d: e.plain }]).replace(/"(d|fill)":/g, '$1: ').replace(/"/g, "'")}`).join(',\n')}
};
`);

const out = path.join(here, '../public/doodles');
fs.mkdirSync(out, { recursive: true });
const listFile = path.join(out, 'files.json');
const before = fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile, 'utf8')) : { files: [] };
const now = [...packs.map(p => `${p.name}.json`), 'LICENSE.txt'];
packs.forEach(p => fs.writeFileSync(path.join(out, `${p.name}.json`), p.body));
fs.writeFileSync(path.join(out, 'LICENSE.txt'), `The drawings in this folder are from Tabler Icons ${VERSION} (https://tabler.io/icons), used under this licence:\n\n${fs.readFileSync(path.join(here, '../node_modules/@tabler/icons/LICENSE'), 'utf8')}`);
const keep = new Set([...now, ...(before.files || []), 'files.json']);
const removed = fs.readdirSync(out).filter(f => !keep.has(f));
removed.forEach(f => fs.unlinkSync(path.join(out, f)));
fs.writeFileSync(listFile, `${JSON.stringify({ version: index.version, files: now, previous: before.files || [] }, null, 1)}\n`);

const server = path.join(here, '../../server/services/tutor');
if (fs.existsSync(server)) fs.writeFileSync(path.join(server, 'doodles.json'), `${JSON.stringify(index)}\n`);
const hand = entries.length - icons.length;
console.log(`${entries.length} doodles (${hand} hand-drawn, ${icons.length} icons): ${core.size} icons in the app, ${packs.length} packs in public/doodles${removed.length ? `, ${removed.length} old files removed` : ''}. Version ${index.version}. ${fs.existsSync(server) ? 'Server index written.' : 'No server folder beside: copy doodles.json yourself.'}`);
