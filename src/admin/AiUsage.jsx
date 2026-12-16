import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageSkeleton } from '../platform/live/loop/Loader';
import { adminApi, errOf, money, num, when } from './adminApi';
import { Kpi, CapBar, DayBars, UsageTable, Section } from './common';

const VIDEO_STATUS = { ready: 'Read', queued: 'Waiting', reading: 'Reading now', failed: 'Failed, will retry', unavailable: 'Will not be read' };

/** Lesson videos read for "Ask about this moment": the queue (most-watched first), what reading cost, and why any could not be read. */
function LessonVideos() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  // an older server without this, or a role that cannot see it: the section is simply not shown
  const load = () => adminApi.videos().then(r => setD(r.data)).catch(e => { const st = e && e.response && e.response.status; if (st !== 404 && st !== 403) setErr(errOf(e)); });
  useEffect(() => { load(); }, []);
  const reread = async id => { setErr(''); try { await adminApi.rereadVideo(id); load(); } catch (e) { setErr(errOf(e)); } };
  if (!d && !err) return null;
  const s = d && d.settings;
  return (
    <Section title="Lesson videos read for “Ask about this moment”" icon="video" style={{ marginBottom: 18 }}>
      {err && <p className="pf-small" role="alert">{err}</p>}
      {d && <>
        <p className="pf-small pf-muted" style={{ marginTop: 0 }}>Reading is <b>{s.on ? 'on' : 'off'}</b>{s.on ? ` · ${s.readsToday} of ${s.perDay} read today` : ' (needs VIDEO_READ=on and a Gemini key)'}. Each video is read once and shared by every student who watches it.{Object.keys(d.totals).length > 0 && ` ${Object.entries(d.totals).map(([k, v]) => `${VIDEO_STATUS[k] || k}: ${v.videos}`).join(' · ')} · spent ${money(Object.values(d.totals).reduce((a, v) => a + v.usd, 0))}.`}</p>
        {d.videos.length === 0 ? <p className="pf-small pf-muted" style={{ margin: 0 }}>No student has opened a lesson video with this switched on yet.</p> : (
          <div className="pf-tablewrap"><table className="pf-atable"><thead><tr><th>Video</th><th className="r">Opens</th><th className="r">Minutes</th><th>Status</th><th className="r">Cost</th><th /></tr></thead>
            <tbody>{d.videos.slice(0, 25).map(v => <tr key={v.videoId}><td><a href={`https://www.youtube.com/watch?v=${v.videoId}`} target="_blank" rel="noopener noreferrer">{v.title || v.videoId}</a>{v.channel ? <span className="pf-muted"> · {v.channel}</span> : null}{v.error ? <div className="pf-small pf-muted">{v.error}</div> : null}</td>
              <td className="r">{num(v.demand)}</td><td className="r">{v.minutes ?? '—'}</td><td>{VIDEO_STATUS[v.status] || v.status}</td><td className="r">{money(v.costUsd)}</td>
              <td>{['failed', 'unavailable', 'ready'].includes(v.status) && <button type="button" className="pf-btn sm ghost" onClick={() => reread(v.videoId)}>{v.status === 'ready' ? 'Read again' : 'Try again'}</button>}</td></tr>)}</tbody></table></div>
        )}
      </>}
    </Section>
  );
}

/** AI spend and tokens over a period: by day, by task, by model, by account, and recent errors. */
export default function AiUsage() {
  const [days, setDays] = useState(30);
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { setD(null); adminApi.ai(days).then(r => setD(r.data)).catch(e => setErr(errOf(e))); }, [days]);
  if (err) return <p role="alert">{err}</p>;
  if (!d) return <PageSkeleton label="Loading AI usage" />;
  const t = d.totals;
  return (
    <>
      <div className="pf-filters">
        <label className="pf-small" htmlFor="ai-days">Period</label>
        <select id="ai-days" className="pf-select" value={days} onChange={e => setDays(Number(e.target.value))}><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option></select>
      </div>
      <div className="pf-kpis">
        <Kpi label="Spend" value={money(t.usd)} sub={`${num(t.calls)} call${t.calls === 1 ? '' : 's'}`} />
        <Kpi label="Tokens" value={num(t.inputTokens + t.outputTokens)} sub={`${num(t.inputTokens)} in · ${num(t.outputTokens)} out`} />
        <Kpi label="Average per call" value={t.calls ? money(t.usd / t.calls) : '—'} sub={t.calls ? `${num(Math.round((t.inputTokens + t.outputTokens) / t.calls))} tokens` : ''} />
        <Kpi label="Errors" value={num(t.errors)} sub={t.calls ? `${((t.errors / t.calls) * 100).toFixed(1)}% of calls` : ''} />
        <Kpi label="Daily cap" value={money(d.caps.dailyUsd)} sub={`monthly ${money(d.caps.monthlyUsd)} · ${d.caps.studentDailyCalls} calls a student a day`}><CapBar used={(d.daily[d.daily.length - 1] || {}).usd || 0} cap={d.caps.dailyUsd} label="Today against the daily cap" /></Kpi>
      </div>
      <Section title="Spend per day" icon="chart" style={{ marginBottom: 18 }}>
        <DayBars rows={d.daily} label={`AI spend per day for the last ${days} days`} height={140} />
        <div className="pf-row pf-between pf-small pf-muted" style={{ marginTop: 6 }}><span>{d.daily[0] && d.daily[0].day}</span><span>{d.daily.length && d.daily[d.daily.length - 1].day}</span></div>
      </Section>
      <div className="pf-grid g2" style={{ marginBottom: 18 }}>
        <Section title="By task" icon="layers"><UsageTable rows={d.byTask} first={r => r.key} firstLabel="Task" /></Section>
        <Section title="By model" icon="brain"><UsageTable rows={d.byModel} first={r => r.key} firstLabel="Model" /></Section>
      </div>
      <Section title="By account" icon="users" style={{ marginBottom: 18 }}><UsageTable rows={d.byStudent} first={r => (r.email ? `${r.name} · ${r.email}` : r.name)} firstLabel="Account" link /></Section>
      <Section title="Answers that did not fit the student" icon="shield" style={{ marginBottom: 18 }}>
        {(d.guard || []).length === 0 ? <p className="pf-small pf-muted" style={{ margin: 0 }}>Nothing in this period: no answer named an exam or stage the student is past.</p> : (
          <div className="pf-tablewrap"><table className="pf-atable"><thead><tr><th>Task</th><th className="r">Caught</th><th className="r">Asked again</th><th className="r">Cleaned afterwards</th></tr></thead>
            <tbody>{d.guard.map(g => <tr key={g.task}><td>{g.task}</td><td className="r">{num(g.caught)}</td><td className="r">{num(g.retried)}</td><td className="r">{num(g.cleaned)}</td></tr>)}</tbody></table>
            <p className="pf-small pf-muted" style={{ margin: '8px 0 0' }}>A rise for one task means its instructions need work.</p></div>
        )}
      </Section>
      <LessonVideos />
      <Section title="Recent errors" icon="alert">
        {d.errors.length === 0 ? <p className="pf-small pf-muted" style={{ margin: 0 }}>No errors in this period.</p> : (
          <div className="pf-tablewrap"><table className="pf-atable"><thead><tr><th>When</th><th>Task</th><th>Model</th><th>Error</th><th>Account</th></tr></thead>
            <tbody>{d.errors.map((e, k) => <tr key={k}><td>{when(e.at)}</td><td>{e.task}</td><td>{e.model}</td><td>{e.code || '—'}</td><td>{e.userId ? <Link to={`/admin/users/${e.userId}`}>Open</Link> : '—'}</td></tr>)}</tbody></table></div>
        )}
      </Section>
    </>
  );
}
