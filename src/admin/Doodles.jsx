import { useEffect, useState } from 'react';
import { PageSkeleton } from '../platform/live/loop/Loader';
import { Pill } from '../platform/ui/kit';
import { drawingOf, loadPack, useDoodles } from '../platform/live/tutor/doodles';
import { adminApi, errOf, num, ago, can } from './adminApi';
import { Kpi, DayBars, Section } from './common';
import { useOutletContext } from 'react-router-dom';

// The tutor's pictures: the tutor model names what it draws in plain words and the server's picture finder picks the doodle
// (server/services/tutor/pictures.js). This shows how well that goes, and is where its misses are fixed: match the words to a
// doodle, block a wrong pairing, or mark the words as needing a new drawing. See server/docs/DOODLE_ENGINE.md.
const FOUND = [['exact', 'By its name'], ['phrase', 'By its words'], ['score', 'By word match'], ['learned', 'Learned'], ['again', 'Same lesson again'], ['miss', 'Not found (a box)']];
const HOW = { reviewed: ['leaf', 'Matched by an admin'], meaning: ['sky', 'Matched by meaning'], blocked: ['coral', 'Blocked'] };
const pct = (n, all) => (all ? `${Math.round((n / all) * 1000) / 10}%` : '—');

/** A doodle as a small plain drawing (its pack loaded when needed). */
export function DoodleThumb({ name, pack, title }) {
  useDoodles();
  const parts = drawingOf(name);
  useEffect(() => { if (!parts && pack) loadPack(pack); }, [name, pack, parts]);
  return (
    <svg className="pf-doodle-thumb" viewBox="-6 -6 112 112" role="img" aria-label={title || String(name).replace(/_/g, ' ')}>
      {parts ? parts.map((p, i) => <path key={i} d={p.d} transform={p.transform} className={p.fill ? 'fill' : undefined} style={p.fill ? { fill: p.fill, opacity: 0.55 } : undefined} />) : <circle cx="50" cy="50" r="30" fill="none" stroke="#c9cfdb" strokeWidth="3" />}
    </svg>
  );
}
const Pick = ({ g, onPick, disabled, hint }) => (
  <button type="button" className="pf-doodle-pick" disabled={disabled} onClick={() => onPick(g.doodle)} title={hint || `Use ${g.doodle}`}>
    <DoodleThumb name={g.doodle} pack={g.pack} /><span>{g.doodle.replace(/_/g, ' ')}{g.score != null ? <span className="pf-muted"> · {Math.round(g.score * 100)}%</span> : null}</span>
  </button>
);

/** One word to review: what the tutor asked for, how often, its best guesses, and what to do. */
function MissRow({ m, act, busy }) {
  const [q, setQ] = useState('');
  const [found, setFound] = useState(null);
  const [subjectOnly, setSubjectOnly] = useState(false);
  const search = async e => { e.preventDefault(); if (!q.trim()) return; try { setFound((await adminApi.doodleSearch(q)).data.results); } catch { setFound([]); } };
  const pick = doodle => act(() => adminApi.doodleWord({ key: m.key, subject: subjectOnly ? m.subject : '', doodle }));
  return (
    <div className="pf-card-row" style={{ display: 'grid', gap: 8, padding: '12px 0', borderTop: '1px solid var(--line)' }}>
      <div className="pf-row" style={{ gap: 8, flexWrap: 'wrap', alignItems: 'baseline' }}>
        <b>“{m.said[0] || m.key}”</b>
        {m.said.length > 1 && <span className="pf-small pf-muted">also {m.said.slice(1).map(s => `“${s}”`).join(', ')}</span>}
        {m.subject && <Pill tone="grey">{m.subject}</Pill>}
        {m.count > 0 && <span className="pf-small">not found {num(m.count)}×</span>}
        {m.reports > 0 && <Pill tone="coral">reported wrong {m.reports}×</Pill>}
        <span className="pf-small pf-muted">{ago(m.lastAt)}</span>
      </div>
      {m.lastQuestion && <span className="pf-small pf-muted">In a lesson on: “{m.lastQuestion}”</span>}
      {m.reported && (
        <div className="pf-row" style={{ gap: 8, alignItems: 'center' }}>
          <span className="pf-small">Reported as wrong:</span><DoodleThumb name={m.reported.doodle} pack={m.reported.pack} /><span className="pf-small">{m.reported.doodle.replace(/_/g, ' ')}</span>
          <button type="button" className="pf-btn sm ghost" disabled={busy} onClick={() => act(() => adminApi.doodleBlock({ key: m.key, doodle: m.reported.doodle }))}>Never use it for these words</button>
        </div>
      )}
      {m.guesses.length > 0 && <div className="pf-doodle-picks"><span className="pf-small pf-muted" style={{ alignSelf: 'center' }}>Closest:</span>{m.guesses.map(g => <Pick key={g.doodle} g={g} onPick={pick} disabled={busy} hint={`${g.how === 'meaning' ? 'Close in meaning' : 'Shares words'}: use ${g.doodle}`} />)}</div>}
      <form className="pf-row" style={{ gap: 6, flexWrap: 'wrap' }} onSubmit={search}>
        <input className="pf-input sm" style={{ maxWidth: 220 }} value={q} onChange={e => setQ(e.target.value)} placeholder="Find another doodle" aria-label={`Find a doodle for ${m.key}`} />
        <button type="submit" className="pf-btn sm ghost">Search</button>
        {m.subject && <label className="pf-small"><input type="checkbox" checked={subjectOnly} onChange={e => setSubjectOnly(e.target.checked)} /> only in {m.subject} lessons</label>}
        <span className="pf-grow" />
        <button type="button" className="pf-btn sm ghost" disabled={busy} onClick={() => act(() => adminApi.doodleMiss(m.id, 'wanted'))}>Needs a new drawing</button>
        <button type="button" className="pf-btn sm ghost" disabled={busy} onClick={() => act(() => adminApi.doodleMiss(m.id, 'ignored'))}>Ignore</button>
      </form>
      {found && (found.length ? <div className="pf-doodle-picks">{found.map(g => <Pick key={g.doodle} g={g} onPick={pick} disabled={busy} />)}</div> : <span className="pf-small pf-muted">No doodle has those words.</span>)}
    </div>
  );
}

const download = (name, data) => {
  const url = URL.createObjectURL(new Blob([`${JSON.stringify(data, null, 1)}\n`], { type: 'application/json' }));
  const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export default function Doodles() {
  const { me } = useOutletContext() || {};
  const [days, setDays] = useState(30);
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const load = () => adminApi.doodles(days).then(r => setD(r.data)).catch(e => setErr(errOf(e)));
  useEffect(() => { setD(null); load(); }, [days]);
  const act = async fn => { setBusy(true); setErr(''); try { await fn(); await load(); } catch (e) { setErr(errOf(e)); } finally { setBusy(false); } };
  if (!d) return err ? <p role="alert">{err}</p> : <PageSkeleton label="Loading tutor pictures" />;
  const h = d.health, L = d.library;
  const canAct = can(me, 'act');
  return (
    <>
      <div className="pf-filters">
        <label className="pf-small" htmlFor="pic-days">Period</label>
        <select id="pic-days" className="pf-select" value={days} onChange={e => setDays(Number(e.target.value))}><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option></select>
      </div>
      {err && <p role="alert">{err}</p>}
      <div className="pf-kpis">
        <Kpi label="Doodles" value={num(L.total)} sub={`${L.hand} drawn by hand · ${L.core} ship in the app`} />
        <Kpi label="Pictures drawn" value={num(h.pictures)} sub={`in the last ${h.days} days`} />
        <Kpi label="Found a doodle" value={h.pictures ? pct(h.pictures - h.totals.miss, h.pictures) : '—'} sub={h.missRate != null ? `${h.missRate}% became a labelled box` : 'nothing drawn yet'} />
        <Kpi label="Time to find one" value={h.timings.p50 != null ? `${h.timings.p50} ms` : '—'} sub={h.timings.p99 != null ? `99% under ${h.timings.p99} ms (this server, since it started)` : 'no lookups since the server started'} />
        <Kpi label="Learned words" value={num(d.learned.total)} sub={d.settings.meaning ? `matching by meaning is on (from ${Math.round(d.settings.meaningMin * 100)}%)` : 'matching by meaning is off'} />
      </div>
      <div className="pf-grid g2" style={{ marginBottom: 18 }}>
        <Section title="How pictures were found" icon="search">
          <div className="pf-tablewrap"><table className="pf-atable"><tbody>{FOUND.map(([k, label]) => <tr key={k}><td>{label}</td><td className="r">{num(h.totals[k])}</td><td className="r pf-muted">{pct(h.totals[k], h.pictures)}</td></tr>)}</tbody></table></div>
          <p className="pf-small pf-muted" style={{ margin: '8px 0 0' }}>The tutor names what it draws in plain words; the server finds the doodle in memory. {d.settings.mode === 'list' ? 'TUTOR_PICTURES=list: the tutor is being given every name instead.' : ''}</p>
        </Section>
        <Section title="Labelled boxes per day" icon="chart">
          <DayBars rows={h.daily} value={r => r.found.miss} fmt={n => `${n} not found`} label="Pictures not found per day" height={120} />
          <p className="pf-small pf-muted" style={{ margin: '8px 0 0' }}>Each is a word below. Matching it, or drawing a doodle for it, fixes it for every student after.</p>
        </Section>
      </div>
      <Section title={`To review (${d.review.length})`} icon="flag" style={{ marginBottom: 18 }}>
        {d.review.length === 0 ? <p className="pf-small pf-muted" style={{ margin: 0 }}>Nothing to review: every picture asked for was found, or has been dealt with.</p>
          : <div>{!canAct && <p className="pf-small pf-muted">Your role can look but not change these.</p>}{d.review.map(m => <MissRow key={m.id} m={m} act={act} busy={busy || !canAct} />)}</div>}
      </Section>
      <Section title={`Wanted drawings (${d.wanted.length})`} icon="edit" style={{ marginBottom: 18 }}>
        {d.wanted.length === 0 ? <p className="pf-small pf-muted" style={{ margin: 0 }}>None yet. Words marked “Needs a new drawing” are listed here, most missed first.</p> : (
          <>
            <div className="pf-tablewrap"><table className="pf-atable"><thead><tr><th>Words</th><th>Subject</th><th className="r">Missed</th><th>Example</th><th /></tr></thead>
              <tbody>{d.wanted.map(m => <tr key={m.id}><td><b>{m.said[0] || m.key}</b></td><td>{m.subject || '—'}</td><td className="r">{num(m.count)}</td><td className="pf-small pf-muted">{m.lastQuestion || ''}</td>
                <td>{canAct && <><button type="button" className="pf-btn sm ghost" disabled={busy} onClick={() => act(() => adminApi.doodleMiss(m.id, 'drawn'))}>Drawn</button><button type="button" className="pf-btn sm ghost" disabled={busy} onClick={() => act(() => adminApi.doodleMiss(m.id, 'new'))}>Back to review</button></>}</td></tr>)}</tbody></table></div>
            <button type="button" className="pf-btn sm ghost" style={{ marginTop: 8 }} onClick={async () => download('wanted-doodles.json', (await adminApi.doodleWanted()).data.wanted)}>Download the list</button>
          </>
        )}
      </Section>
      <Section title={`Learned words (${num(d.learned.total)})`} icon="brain" style={{ marginBottom: 18 }}>
        {d.learned.rows.length === 0 ? <p className="pf-small pf-muted" style={{ margin: 0 }}>None yet. Words matched here, by meaning, or blocked after reports appear here.</p> : (
          <div className="pf-tablewrap"><table className="pf-atable"><thead><tr><th>Words</th><th>Doodle</th><th>How</th><th>Lessons</th><th /></tr></thead>
            <tbody>{d.learned.rows.map(w => <tr key={w.id}><td><b>{w.key}</b></td><td><span className="pf-row" style={{ gap: 6, alignItems: 'center' }}><DoodleThumb name={w.doodle} pack={w.pack} />{w.doodle.replace(/_/g, ' ')}</span></td>
              <td><Pill tone={(HOW[w.how] || ['grey'])[0]}>{(HOW[w.how] || [0, w.how])[1]}</Pill>{w.score != null ? <span className="pf-small pf-muted"> {Math.round(w.score * 100)}%</span> : null}{w.by && w.how !== 'meaning' ? <span className="pf-small pf-muted"> · {w.by}</span> : null}</td>
              <td className="pf-small">{w.subject || 'all'}</td>
              <td>{canAct && <button type="button" className="pf-btn sm ghost" disabled={busy} onClick={() => act(() => adminApi.doodleForget(w.id))}>Remove</button>}</td></tr>)}</tbody></table></div>
        )}
      </Section>
      <Section title="The library" icon="layers">
        <p className="pf-small" style={{ marginTop: 0 }}>Version {L.version} · {L.source}</p>
        <div className="pf-chip-row" style={{ marginBottom: 10 }}>{L.subjects.map(s => <Pill key={s} tone="grey">{s} {L.bySubject[s] || 0}</Pill>)}</div>
        <p className="pf-small pf-muted">To change which drawings ship inside the app, download how often each was used, save it as <code>client/scripts/doodle-usage.json</code> and run <code>npm run doodles</code>.</p>
        <button type="button" className="pf-btn sm ghost" onClick={async () => download('doodle-usage.json', (await adminApi.doodleUsage()).data)}>Download usage</button>
      </Section>
    </>
  );
}
