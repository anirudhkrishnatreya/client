import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { W, H, FONT, titleMarks, marksFor, linkMarks, seedOf, setTextScale } from './layout';
import { useDoodles } from './doodles';

// The whiteboard. Shows the scene of the step being said: what earlier steps drew is already there, and this step's things are
// drawn as it is spoken, one after another, timed to the sentence (`duration`). Nothing here talks to the server.
const PLACED = new Set(['doodle', 'text', 'box', 'circle', 'equation', 'list', 'flow', 'pile', 'dots', 'bars']);
const LIVE = new Set(['playing', 'paused', 'starting', 'gap', 'between', 'waiting']);

/** One mark: a sketchy path or handwritten text, drawn in over `dur` ms after `delay` when animated. */
function Mark({ m, anim }) {
  const style = anim ? { animationDuration: `${anim.dur}ms`, animationDelay: `${anim.delay}ms` } : undefined;
  if (m.kind === 'text') {
    return (
      <text x={m.x} y={m.y} textAnchor={m.anchor} fontFamily={FONT} fontSize={m.size} fontWeight={m.weight} fill={m.color} stroke="#fffefb" strokeWidth={m.size > 20 ? 6 : 5} strokeLinejoin="round" paintOrder="stroke" className={anim ? 'pf-tb-write' : undefined} style={style}>
        {m.lines.map((l, i) => <tspan key={i} x={m.x} dy={i ? m.size * 1.15 : 0}>{l}</tspan>)}
      </text>
    );
  }
  return <path d={m.d} stroke={m.stroke || 'none'} strokeWidth={m.width} fill={m.fill || 'none'} transform={m.transform} strokeLinecap="round" strokeLinejoin="round" pathLength={m.stroke ? 1 : undefined} className={anim ? (m.stroke ? 'pf-tb-draw' : 'pf-tb-fade') : undefined} style={style} />;
}

/** The marks of one step's actions, given what is on the board before it (`items` is updated with what it places). */
function stepMarks(step, items) {
  const groups = [];
  for (const a of step.draw) {
    if (PLACED.has(a.type)) { items.set(a.id, a); groups.push(Object.assign(marksFor(a), { bubbleOn: null })); }
  }
  for (const a of step.draw) {
    if (!PLACED.has(a.type)) groups.push(Object.assign(linkMarks(a, items), { bubbleOn: a.type === 'bubble' ? a.on : null }));
  }
  return groups.filter(g => g.length);
}

/** When each of a step's groups is drawn: spread over most of the sentence, so the picture finishes as the words do. */
function schedule(groups, duration) {
  const n = groups.length || 1;
  const window = Math.min(duration * 0.8, n * 3000);
  const slot = window / n;
  return groups.map((g, i) => {
    const paths = g.filter(m => m.kind === 'path').length || 1;
    let p = 0;
    return g.map(m => {
      if (m.kind === 'text') return { delay: Math.round(i * slot + slot * 0.45), dur: Math.round(slot * 0.55) };
      const k = p; p += 1;
      return { delay: Math.round(i * slot + (k / paths) * slot * 0.35), dur: Math.round(slot * 0.65) };
    });
  });
}

function Board({ steps, scenes, current, status, duration, stepStart, title = '' }) {
  const sceneIdx = current >= 0 && steps[current] ? steps[current].scene : scenes.length - 1;
  const animate = LIVE.has(status) && current >= 0;
  const reduce = useMemo(() => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);

  // a small board (a phone) gets bigger writing, so it stays readable
  const box = useRef(null);
  const [ts, setTs] = useState(1);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([e]) => { const w = e.contentRect.width; setTs(w && w < 520 ? 1.45 : w && w < 760 ? 1.2 : 1); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // every step of this scene up to the current one, as groups of marks (worked out once per step, and again when a pack of
  // drawings arrives)
  const pics = useDoodles();
  const cache = useRef(new Map());
  const built = useMemo(() => {
    setTextScale(ts);
    const items = new Map();
    const out = [];
    steps.forEach((s, j) => {
      if (s.scene !== sceneIdx || j > current) return;
      const key = `${pics}|${ts}|${j}|${scenes[s.scene] || ''}|${s.say}|${JSON.stringify(s.draw)}`;
      let groups = cache.current.get(key);
      if (!groups) { groups = stepMarks(s, items); cache.current.set(key, groups); }
      else s.draw.forEach(a => { if (PLACED.has(a.type)) items.set(a.id, a); });
      out.push({ j, groups });
    });
    // a thing says one thing at a time: a newer speech bubble on it replaces the older one; and bubbles are placed against
    // everything on the board now, so one drawn early moves out of the way of what came later
    const latest = new Map();
    out.forEach(({ j }) => steps[j].draw.forEach(a => { if (a.type === 'bubble') latest.set(a.on, { j, a }); }));
    const bubbles = new Map([...latest.values()].map(({ j }) => [j, []]));
    latest.forEach(({ j, a }) => { const g = Object.assign(linkMarks(a, items), { bubbleOn: a.on }); if (g.length) bubbles.get(j).push(g); });
    return out.map(({ j, groups }) => ({ j, groups: [...groups.filter(g => !g.bubbleOn), ...(bubbles.get(j) || [])] }));
  }, [steps, scenes, sceneIdx, current, ts, pics]);
  const heading = useMemo(() => { setTextScale(ts); return titleMarks(scenes[sceneIdx] || title, seedOf(scenes[sceneIdx] || title)); }, [scenes, sceneIdx, title, ts]);
  const [thinking, setThinking] = useState(false);
  useEffect(() => {
    if (status !== 'waiting' && status !== 'starting') { setThinking(false); return undefined; }
    const t = setTimeout(() => setThinking(true), 350);
    return () => clearTimeout(t);
  }, [status]);

  return (
    <svg ref={box} className={`pf-tb-board${status === 'paused' ? ' paused' : ''}`} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Whiteboard: ${scenes[sceneIdx] || title || 'empty'}`}>
      <rect x="0" y="0" width={W} height={H} fill="#fffefb" />
      {(scenes[sceneIdx] || title) && <g key={`t-${sceneIdx}`}>{heading.map((m, i) => <Mark key={i} m={m} anim={animate && !reduce && steps.findIndex(s => s.scene === sceneIdx) === current ? { delay: 0, dur: 500 } : null} />)}</g>}
      {built.map(({ j, groups }) => {
        const live = animate && !reduce && j === current;
        const timing = live ? schedule(groups, duration) : null;
        return (
          <g key={live ? `s${j}-${stepStart}` : `s${j}`}>
            {groups.map((g, gi) => g.map((m, mi) => <Mark key={`${gi}-${mi}`} m={m} anim={timing ? timing[gi][mi] : null} />))}
          </g>
        );
      })}
      {thinking && <g className="pf-tb-thinking" aria-hidden="true"><circle cx={W - 70} cy={36} r="5" /><circle cx={W - 52} cy={36} r="5" /><circle cx={W - 34} cy={36} r="5" /></g>}
    </svg>
  );
}

export default memo(Board);
export { stepMarks, schedule };
