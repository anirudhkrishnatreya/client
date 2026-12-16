// Builds the tutor's icon doodles from Tabler Icons (MIT): node scripts/build-doodles.mjs
// Reads scripts/doodle-list.mjs, takes each chosen icon's paths from @tabler/icons, scales them from Tabler's 24 x 24 box to our
// 100 x 100 one, and writes:
//   src/platform/live/tutor/doodles.generated.js   the drawings, by name (with Tabler's licence notice)
//   ../server/services/tutor/doodles.json          every name the tutor model may use, grouped by subject (when the server sits beside)
// It stops, changing nothing, if a name is used twice, an icon does not exist, two names share one drawing, or a name clashes with a
// hand-drawn doodle.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { SUBJECTS } from './doodle-list.mjs';
import { HAND_DOODLES } from '../src/platform/live/tutor/doodles.hand.js';

const require = createRequire(import.meta.url);
const svgpath = require('svgpath');
const NODES = require('@tabler/icons/tabler-nodes-outline.json');
const VERSION = require('@tabler/icons/package.json').version;
const here = path.dirname(fileURLToPath(import.meta.url));
const NAME = /^[a-z][a-z0-9_]{1,30}$/;

const problems = [];
const seen = new Map();
const iconUsed = new Map();
Object.keys(HAND_DOODLES).forEach(n => seen.set(n, 'hand-drawn'));
const out = {};
const subjects = {};
for (const [subject, list] of Object.entries(SUBJECTS)) {
  subjects[subject] = [];
  for (const [name, icon] of Object.entries(list)) {
    if (!NAME.test(name)) problems.push(`bad name "${name}"`);
    if (seen.has(name)) { problems.push(`"${name}" is used twice (${seen.get(name)} and ${subject})`); continue; }
    seen.set(name, subject);
    const nodes = NODES[icon];
    if (!nodes) { problems.push(`no Tabler icon "${icon}" (for ${name})`); continue; }
    if (iconUsed.has(icon)) { problems.push(`"${name}" and "${iconUsed.get(icon)}" are the same drawing (${icon})`); continue; }
    iconUsed.set(icon, name);
    const d = nodes.filter(([tag, a]) => tag === 'path' && a.d && a.stroke !== 'none').map(([, a]) => a.d).join(' ');
    out[name] = svgpath(d).scale(100 / 24).round(1).toString();
    subjects[subject].push(name);
  }
}
if (problems.length) { console.error(`Nothing written:\n  ${problems.join('\n  ')}`); process.exit(1); }

const licence = fs.readFileSync(path.join(here, '../node_modules/@tabler/icons/LICENSE'), 'utf8').trim().split('\n').map(l => `// ${l}`.trimEnd()).join('\n');
const js = `// Written by scripts/build-doodles.mjs from Tabler Icons ${VERSION}; do not edit by hand (change scripts/doodle-list.mjs and run it again).
// Line drawings in a 100 x 100 box, one path each, made sketchy by rough.js when drawn.
//
${licence}

export const ICON_DOODLES = {
${Object.entries(out).map(([n, d]) => `  ${n}: [{ d: '${d}' }]`).join(',\n')}
};

export const SUBJECTS = ${JSON.stringify(subjects, null, 2).replace(/\n/g, '\n')};
`;
fs.writeFileSync(path.join(here, '../src/platform/live/tutor/doodles.generated.js'), js);

const all = { hand: Object.keys(HAND_DOODLES), subjects, total: Object.keys(HAND_DOODLES).length + Object.keys(out).length, source: `Tabler Icons ${VERSION} (MIT) and hand-drawn` };
const server = path.join(here, '../../server/services/tutor');
if (fs.existsSync(server)) fs.writeFileSync(path.join(server, 'doodles.json'), `${JSON.stringify(all, null, 2)}\n`);
console.log(`${Object.keys(out).length} icon doodles + ${Object.keys(HAND_DOODLES).length} hand-drawn = ${all.total}. ${fs.existsSync(server) ? 'Server list written.' : 'No server folder beside: copy doodles.json yourself.'}`);
