// The tutor's doodles on the page. The hand-drawn ones (doodles.hand.js) and the most used icons (doodles.core.js, written by
// scripts/build-doodles.mjs) ship with the app; every other drawing is in a pack of about 100 under /doodles/ on this site, loaded
// the first time a lesson draws one of its doodles (the server says which pack with each doodle). A pack's file name changes
// whenever its contents do, so the browser may keep it as long as it likes. A doodle whose pack has not arrived yet is drawn as a
// light placeholder, and the board redraws when it comes.
import { useSyncExternalStore } from 'react';
import { HAND_DOODLES } from './doodles.hand';
import { CORE_DOODLES, LIBRARY_VERSION } from './doodles.core';

const parts = v => (typeof v === 'string' ? [{ d: v }] : v);
const known = new Map(Object.entries({ ...CORE_DOODLES, ...HAND_DOODLES }));
const loads = new Map();                           // pack → Promise<boolean>
const subs = new Set();
let version = 0;
const PACK = /^[a-z]+-\d+\.[0-9a-f]{10}$/;
const base = () => ((typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) || '/').replace(/\/?$/, '/');

export { LIBRARY_VERSION, HAND_DOODLES };
/** The parts of a doodle's drawing ([{ d, fill?, transform? }]), or null when it is not here (yet). */
export const drawingOf = name => known.get(name) || null;
/** How many doodles the page has now (shipped, and loaded from packs). */
export const knownCount = () => known.size;

/** Loads one pack (once; a failed load is tried again once, then left for the next lesson to try). */
export function loadPack(pack, { fetchImpl = (typeof fetch !== 'undefined' ? fetch : null) } = {}) {
  if (!PACK.test(String(pack)) || !fetchImpl) return Promise.resolve(false);
  if (loads.has(pack)) return loads.get(pack);
  const p = (async () => {
    for (let k = 0; k < 2; k += 1) {
      try {
        const r = await fetchImpl(`${base()}doodles/${pack}.json`, { cache: 'force-cache' });
        if (!r.ok) throw new Error(String(r.status));
        const body = await r.json();
        let added = 0;
        Object.entries(body).forEach(([n, v]) => { if (!known.has(n)) { known.set(n, parts(v)); added += 1; } });
        if (added) { version += 1; subs.forEach(fn => fn()); }
        return true;
      } catch {
        if (k === 1) { loads.delete(pack); return false; }
        await new Promise(res => setTimeout(res, 400));
      }
    }
    return false;
  })();
  loads.set(pack, p);
  return p;
}

/** The packs a step's drawing still needs. */
export const packsFor = draw => [...new Set((draw || []).filter(a => a && a.type === 'doodle' && !known.has(a.name) && a.pack).map(a => a.pack))];
/** Loads whatever a step's drawing needs; resolves when it has (or could not). */
export const ensureDoodles = (draw, opts) => Promise.all(packsFor(draw).map(p => loadPack(p, opts)));

const subscribe = fn => { subs.add(fn); return () => subs.delete(fn); };
const snapshot = () => version;
/** In a component: re-render when a pack arrives. Returns a number that changes each time. */
export const useDoodles = () => useSyncExternalStore(subscribe, snapshot, snapshot);

/** For tests: forget the packs loaded. */
export function forgetPacks() {
  loads.clear();
  [...known.keys()].forEach(k => { if (!CORE_DOODLES[k] && !HAND_DOODLES[k]) known.delete(k); });
  version += 1;
}
