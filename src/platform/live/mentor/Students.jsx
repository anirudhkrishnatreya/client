import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { usePlatform } from '../../data/store';
import { Avatar, Card, Drawer, Empty, Icon, PageHead, Pill, Progress, Tabs } from '../../ui/kit';
import { dueLabel, fmtDate, fmtShort } from '../../ui/format';
import { errMessage, gradeLabel, mentorApi } from '../liveApi';
import AuthImage from '../loop/AuthImage';
import { WeekTab, LogTab } from './Summary';
import { StatusPill } from '../SessionParts';
import { useLiveEvent } from '../events';
import Markdown from '../coach/Markdown';
import { mmss, watchAt } from '../video/youtube';

/** Where the student asked about their lesson videos (no words: those are in the chats below), and spots they keep getting stuck on. */
export function VideoMoments({ moments, name }) {
  if (!moments || !moments.length) return null;
  return (
    <div className="pf-moments-mentor">
      <h4 style={{ fontSize: 15, margin: '6px 0' }}>Where {name} paused to ask about a video (last 14 days)</h4>
      <ul className="pf-list" style={{ marginBottom: 12 }}>{moments.map(v => (
        <li key={v.videoId} className="pf-small" style={{ display: 'block' }}>
          <b>{v.videoTitle}</b>{v.topic ? <span className="pf-muted"> · {v.topic}</span> : null} · {v.questions} question{v.questions === 1 ? '' : 's'}
          <div className="pf-row pf-wrap" style={{ gap: 6, marginTop: 4 }}>
            {v.stuck.map(s => <a key={s.from} className="pf-pill coral" href={watchAt(v.videoId, s.from) || undefined} target="_blank" rel="noopener noreferrer" title="Open the video at this moment">Stuck at {s.label} · asked {s.count} times</a>)}
            {v.asks.filter(x => !v.stuck.some(s => x.t >= s.from && x.t <= s.to)).slice(0, 6).map(x => <a key={`${x.t}-${x.at}`} className="pf-pill grey" href={watchAt(v.videoId, x.t) || undefined} target="_blank" rel="noopener noreferrer">{mmss(x.t)}</a>)}
          </div>
        </li>))}
      </ul>
    </div>
  );
}

const A = { submitted: ['leaf', 'Done'], in_progress: ['gold', 'Started'], not_started: ['grey', 'Not started'] };
const ST = { todo: 'To do', doing: 'In progress', review: 'With mentor', done: 'Done' };

const PACE = { 'speed-up': ['leaf', 'Faster'], 'slow-down': ['gold', 'Slower'], continue: ['sky', 'Steady'], start: ['grey', 'First week'] };

/** One "not fair" a student flagged: what they were asked, what they wrote, what the AI said, and the mentor's reply. */
function Flag({ studentId, f, onDone }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const send = async e => { e.preventDefault(); setBusy(true); setErr(''); try { await mentorApi.replyLoop(studentId, f.id, text.trim()); setText(''); await onDone(); } catch (x) { setErr(errMessage(x)); } finally { setBusy(false); } };
  const j = f.context && f.context.judgement;
  return (
    <li style={{ display: 'block' }}>
      <div className="pf-row pf-wrap" style={{ gap: 8 }}><Pill tone={f.status === 'open' ? 'coral' : 'leaf'}>{f.status === 'open' ? 'Waiting for you' : 'Replied'}</Pill><b>{f.target === 'judgement' ? `Week ${f.weekNumber} feedback` : 'Practice questions'}</b></div>
      {f.note && <p className="pf-small" style={{ margin: '6px 0' }}>“{f.note}”</p>}
      {f.context && f.target === 'judgement' && (
        <details><summary className="pf-small">See the task, their work and the AI's judgement</summary>
          <p className="pf-small"><b>Task:</b> {f.context.task}</p>
          <p className="pf-small" style={{ whiteSpace: 'pre-wrap' }}><b>Their work:</b> {f.context.work}</p>
          {f.context.photos && f.context.photos.length > 0 && <div className="pf-row pf-wrap" style={{ gap: 8 }}>{f.context.photos.map((pid, k) => <AuthImage key={pid} path={`/v2/platform/mentor/students/${studentId}/photos/${pid}`} alt={`Photo ${k + 1} of their work`} />)}</div>}
          {j && j.criteria && <ul className="pf-small">{j.criteria.map(c => <li key={c.name}>{c.name}: {c.band}. {c.comment}</li>)}</ul>}
          {j && j.feedback && <p className="pf-small"><b>AI feedback:</b> {j.feedback}</p>}
        </details>
      )}
      {f.context && f.target === 'practice' && (
        <details><summary className="pf-small">See the questions</summary><ol className="pf-small">{f.context.items.map((x, k) => <li key={k}>{x.prompt}{x.answer ? ` (answer: ${x.answer})` : ''}</li>)}</ol></details>
      )}
      {f.reply ? <p className="pf-small" style={{ margin: '6px 0 0' }}><b>Your reply:</b> {f.reply.text}</p> : (
        <form onSubmit={send} style={{ marginTop: 8 }}>
          <textarea className="pf-input" rows="2" aria-label="Reply to the student" maxLength={1000} placeholder="Your reply, shown to the student" value={text} onChange={e => setText(e.target.value)} />
          <button type="submit" className="pf-btn sm" style={{ marginTop: 6 }} disabled={busy || text.trim().length < 2}>{busy ? 'Sending…' : 'Send reply'}</button>
          {err && <p className="pf-small" role="alert" style={{ color: 'var(--coral)' }}>{err}</p>}
        </form>
      )}
    </li>
  );
}

/** The student's weekly plan as their mentor sees it: where they are, how the last weeks went, and what they flagged. */
function LoopTab({ studentId, loop, reload }) {
  if (!loop) return <Empty icon="target" title="No weekly plan yet">They have not set a goal in the career chat yet.</Empty>;
  return (
    <>
      <p style={{ margin: '0 0 6px' }}><b>{loop.goal.title}</b> · Level {loop.goal.level.number} of {loop.goal.level.total}: {loop.goal.level.title}</p>
      <p className="pf-small pf-muted" style={{ margin: '0 0 6px' }}>Heading to: {loop.goal.endPoint}</p>
      {loop.goal.level.levelUp && <p className="pf-small" style={{ margin: '0 0 6px' }}><b>To move up:</b> {loop.goal.level.levelUp}</p>}
      <p className="pf-small" style={{ margin: '0 0 12px' }}>{loop.week ? `Week ${loop.week.number}` : 'No week yet'} · last active {fmtShort(String(loop.lastActive).slice(0, 10))}</p>
      {loop.recentWeeks.length > 0 && <><h4 style={{ fontSize: 15, margin: '12px 0 6px' }}>Recent weeks</h4>
        <ul className="pf-list">{loop.recentWeeks.map(w => <li key={w.weekNumber}><span className="pf-grow">Week {w.weekNumber}</span><Progress value={w.completion * 100} label={`Week ${w.weekNumber} finished`} /><span className="pf-small pf-muted" style={{ minWidth: 44, textAlign: 'right' }}>{Math.round(w.completion * 100)}%</span></li>)}</ul></>}
      {loop.adaptations.length > 0 && <><h4 style={{ fontSize: 15, margin: '12px 0 6px' }}>How the plan adapted</h4>
        <ul className="pf-list">{[...loop.adaptations].reverse().map(a => <li key={a.week}><span className="pf-grow"><b>After week {a.week}</b><br /><span className="pf-small">{a.summary}</span></span>{PACE[a.pace] && <Pill tone={PACE[a.pace][0]}>{PACE[a.pace][1]}</Pill>}</li>)}</ul></>}
      <h4 style={{ fontSize: 15, margin: '12px 0 6px' }}>Flagged as not fair</h4>
      {loop.flagged.length === 0 ? <p className="pf-small pf-muted">Nothing flagged.</p> : <ul className="pf-list">{loop.flagged.map(f => <Flag key={f.id} studentId={studentId} f={f} onDone={reload} />)}</ul>}
    </>
  );
}

const COACH_KIND = { explain: 'explaining', quiz: 'practice quizzes', plan: 'planning time', career: 'careers', support: 'support', reflect: 'reflecting', other: 'other', safety: 'support with helplines', refused: 'refused' };
/** The student's AI coach chats, read-only, with this week's counts. The student is told their mentor can read them. */
function CoachTab({ studentId, name }) {
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { mentorApi.coach(studentId).then(setD).catch(e => setErr(errMessage(e))); }, [studentId]);
  if (!d) return <p className="pf-small pf-muted" role={err ? 'alert' : 'status'}>{err || 'Loading…'}</p>;
  const kinds = Object.entries(d.week.kinds).sort((a, b) => b[1] - a[1]);
  return (
    <>
      {d.week.flagged && <div className="pf-note" role="alert" style={{ borderColor: 'var(--coral)', marginBottom: 12 }}><b>{name} may need support.</b> Something they wrote to the coach this week worried it; the coach gave them helpline numbers and said you would check in. Please reach out kindly and privately.</div>}
      {d.progress && <div className="pf-tiles" style={{ marginBottom: 12 }}>
        <div className="pf-tile"><div><b>{d.progress.streak.current}</b><span>day streak</span><small>best {d.progress.streak.best}</small></div></div>
        <div className="pf-tile"><div><b>{d.progress.week.minutes}</b><span>minutes this week</span><small>{d.progress.week.focus} in focus</small></div></div>
        <div className="pf-tile"><div><b>{d.progress.week.daysActive}/7</b><span>days active</span></div></div>
        {d.progress.trajectory && <div className="pf-tile"><div><b>{{ ahead: 'Ahead', 'on-track': 'On track', behind: 'Behind', unknown: '–' }[d.progress.trajectory.status]}</b><span>level {d.progress.trajectory.level} of {d.progress.trajectory.levels}</span><small>{d.progress.trajectory.pace}% of recent steps</small></div></div>}
      </div>}
      {(d.checkins || []).length > 0 && <><h4 style={{ fontSize: 15, margin: '6px 0' }}>Check-ins</h4>
        <ul className="pf-list" style={{ marginBottom: 10 }}>{d.checkins.slice(0, 7).map(c => <li key={`${c.kind}-${c.date}`} className="pf-small"><span className="pf-grow">{fmtDate(c.date)} · {{ morning: 'Morning', evening: 'Evening', weekly: 'Week review' }[c.kind]}</span>
          {c.kind === 'morning' && <span>energy {c.energy}/5 · {c.minutes} min</span>}{c.kind === 'evening' && <span>{c.done} step{c.done === 1 ? '' : 's'} ticked{c.confidence ? ` · sure ${c.confidence}/5` : ''}</span>}{c.kind === 'weekly' && c.wish && <span>wants next week: {c.wish}</span>}</li>)}</ul></>}
      {(d.changes || []).length > 0 && <><h4 style={{ fontSize: 15, margin: '6px 0' }}>Changes the coach made at {name}’s request</h4>
        <ul className="pf-small" style={{ marginTop: 0, paddingLeft: 18, marginBottom: 12 }}>{d.changes.slice(0, 6).map(c => <li key={c.id} className={c.undone ? 'pf-strike' : ''}>{c.lines.join('; ')}</li>)}</ul></>}
      <VideoMoments moments={d.moments} name={name} />
      {(d.tutor || []).length > 0 && <div className="pf-tutor-mentor">
        <h4 style={{ fontSize: 15, margin: '6px 0' }}>{name}’s whiteboard sessions with the live tutor</h4>
        {d.tutor.slice(0, 8).map(t => (
          <details key={t.id} className="pf-coach-read">
            <summary><b>{t.title}</b> <span className="pf-small pf-muted">· {new Date(t.lastAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {t.turns.length} question{t.turns.length === 1 ? '' : 's'} · {t.level}</span>{t.flagged && <> <Pill tone="coral">Support</Pill></>}</summary>
            <div className="pf-coach-log" style={{ maxHeight: 360 }}>{t.turns.map((x, i) => (
              <div key={i}>
                <div className="pf-cmsg me"><div className="pf-cbub">{x.asked}</div></div>
                <div className="pf-cmsg coach"><div className="pf-cbub">{x.kind === 'lesson' ? (x.said || '…') : 'A support reply with helpline numbers (no AI).'}{x.interrupted && <span className="pf-small pf-muted"> · cut in</span>}</div></div>
              </div>))}</div>
          </details>))}
      </div>}
      <p className="pf-small" style={{ marginTop: 0 }}>This week: <b>{d.week.chats}</b> chat{d.week.chats === 1 ? '' : 's'}, <b>{d.week.replies}</b> repl{d.week.replies === 1 ? 'y' : 'ies'}{kinds.length ? ` (mostly ${kinds.slice(0, 3).map(([k, n]) => `${COACH_KIND[k] || k} ${n}`).join(', ')})` : ''}.</p>
      {d.chats.length === 0 ? <Empty icon="sparkles" title="No coach chats yet">When {name} talks to the AI coach, the chats appear here, read-only.</Empty> :
        d.chats.map(c => (
          <details key={c.id} className="pf-coach-read">
            <summary><b>{c.title}</b> <span className="pf-small pf-muted">· {new Date(c.lastAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {c.messages.length} messages</span>{c.flagged && <> <Pill tone="coral">Support</Pill></>}{c.sharedAt && <> <Pill tone="sky">Shared with you</Pill></>}</summary>
            <div className="pf-coach-log" style={{ maxHeight: 420 }}>{c.messages.map(m => (
              <div key={m.i} className={`pf-cmsg ${m.role === 'student' ? 'me' : 'coach'}`}><div className="pf-cbub">{m.role === 'student' && m.moment && <span className="pf-moment-at static">{mmss(m.moment.t)}</span>}{m.role === 'coach' ? <Markdown text={m.text} /> : m.text}
                {m.quiz.length > 0 && <p className="pf-small pf-muted" style={{ margin: '6px 0 0' }}>Practice quiz, {m.quiz.length} questions{m.quizResult ? `: ${m.quizResult.score} of ${m.quizResult.of} right` : ', not answered'}.</p>}</div></div>))}</div>
          </details>))}
      <p className="pf-small pf-faint">Read-only. {name} is told on the coach page that you can read these chats.</p>
    </>
  );
}

function Detail({ id, initialTab = 'overview' }) {
  const { actions } = usePlatform();
  const [d, setD] = useState(null);
  const [tab, setTab] = useState(initialTab);
  const [note, setNote] = useState(''); const [share, setShare] = useState(false); const [shareStudent, setShareStudent] = useState(false); const [msg, setMsg] = useState('');
  const load = () => actions.loadStudent(id).then(setD).catch(e => setMsg(errMessage(e)));
  useLiveEvent(['task.changed', 'session.changed'], ev => { if (!ev.studentId || String(ev.studentId) === String(id)) load(); });
  useEffect(() => { setD(null); setTab(initialTab); load(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!d) return <p role="status" className="pf-muted">{msg || 'Loading…'}</p>;
  const s = d.student;
  const setStatus = async (t, status) => { try { await actions.setTaskStatus(t.id, status); await load(); } catch (e) { setMsg(errMessage(e)); } };
  const saveNote = async e => { e.preventDefault(); try { await actions.addNote(id, { text: note, sharedWithParent: share, sharedWithStudent: shareStudent }); setNote(''); setShare(false); setShareStudent(false); await load(); } catch (err) { setMsg(errMessage(err)); } };
  return (
    <>
      <div className="pf-row" style={{ marginBottom: 12 }}><Avatar name={s.name} size={48} /><div className="pf-grow"><b>{gradeLabel(s.grade)}{s.goal ? ` · ${s.goal}` : ''}</b><div className="pf-small pf-muted">{s.lastLoginAt ? `Last signed in ${fmtShort(String(s.lastLoginAt).slice(0, 10))}` : 'Has not signed in yet'}</div></div>
        <Link className="pf-btn sm" to={`../observe/${s.id}`}><Icon name="eye" size={14} />Full observatory</Link><Link className="pf-btn sm ghost" to={`../messages?student=${s.id}`}><Icon name="message" size={14} />Message</Link><Link className="pf-btn sm ghost" to={`../sessions?student=${s.id}`}><Icon name="calendar" size={14} />Book</Link></div>
      {msg && <div className="pf-note" role="alert">{msg}</div>}
      <Tabs label="Student sections" value={tab} onChange={setTab} tabs={[{ id: 'overview', label: 'Overview' }, { id: 'loop', label: 'Weekly plan', count: d.loop ? d.loop.flagged.filter(f => f.status === 'open').length || undefined : undefined }, { id: 'week', label: 'This week' }, { id: 'log', label: 'Daily log', count: (d.logs || []).length || undefined }, { id: 'work', label: 'Tasks', count: d.tasks.length }, { id: 'sessions', label: 'Sessions' }, { id: 'notes', label: 'Notes', count: d.notes.length }, { id: 'situation', label: 'Situation' }, { id: 'coach', label: 'AI coach' }]} />
      {tab === 'overview' && <>
        <div className="pf-grid g2"><div className="pf-note"><b>{s.tasks.done} of {s.tasks.total}</b><br />tasks done</div><div className="pf-note"><b>{s.tasks.overdue}</b><br />overdue</div></div>
        <h4 style={{ fontSize: 16, margin: '16px 0 6px' }}>Career assessment</h4>
        <div className="pf-row pf-wrap"><Pill tone={A[s.assessment.state][0]}>{A[s.assessment.state][1]}</Pill>{s.assessment.hollandCode && <Pill tone="sky">Interest code {s.assessment.hollandCode}</Pill>}</div>
        {d.reports.map(r => <p key={r.assessmentId} style={{ margin: '10px 0 0' }}><Link className="pf-btn sm" to={`/platform/report/mentor/${s.id}/${r.assessmentId}`}>Open career report</Link> <span className="pf-small pf-muted">{fmtDate(String(r.completedAt).slice(0, 10))}</span></p>)}
        <h4 style={{ fontSize: 16, margin: '16px 0 6px' }}>Parent</h4>
        <Pill tone={s.parent === 'linked' ? 'leaf' : 'gold'}>{s.parent === 'linked' ? 'Account set up' : s.parent === 'invited' ? 'Invited, not set up yet' : 'None'}</Pill></>}
      {tab === 'loop' && <LoopTab studentId={id} loop={d.loop} reload={load} />}
      {tab === 'week' && <WeekTab studentId={id} studentName={s.name} onSaved={load} />}
      {tab === 'log' && <LogTab logs={d.logs || []} />}
      {tab === 'coach' && <CoachTab studentId={id} name={d.student.name.split(' ')[0]} />}
      {tab === 'situation' && (!d.situation || !d.situation.draft ? <Empty icon="info" title="No plan drafted yet">When the student fills in My situation and drafts their full plan, you will see it here, to talk through together.</Empty> : <>
        <p style={{ marginTop: 0 }}>{d.situation.draft.summary}</p>
        <div className="pf-row pf-wrap" style={{ gap: 6, marginBottom: 10 }}>{d.situation.draft.careers.map(c => <Pill key={c} tone="sky">{c}</Pill>)}</div>
        <div className="pf-timeline">{d.situation.draft.stages.map(st => <div key={st.when} className="pf-tl"><b>{st.when}</b> <span className="pf-small pf-muted">· {st.focus}</span><ul className="pf-small" style={{ margin: '4px 0 0', paddingLeft: 18 }}>{st.steps.map(x => <li key={x}>{x}</li>)}</ul></div>)}</div>
        {d.situation.draft.askMentor.length > 0 && <><h4 style={{ fontSize: 15, margin: '12px 0 6px' }}>They may ask you</h4><ul className="pf-small" style={{ margin: 0, paddingLeft: 18 }}>{d.situation.draft.askMentor.map(q => <li key={q}>{q}</li>)}</ul></>}
        <h4 style={{ fontSize: 15, margin: '12px 0 6px' }}>What they told us</h4>
        <p className="pf-small pf-muted" style={{ margin: 0 }}>{[d.situation.about.city, d.situation.about.state].filter(Boolean).join(', ') || 'Place not given'}{d.situation.about.stream ? ` · ${d.situation.about.stream}` : ''}{d.situation.about.needScholarship ? ' · needs a scholarship or low-cost options' : ''}{d.situation.about.earnEarly ? ' · needs to earn early' : ''}{d.situation.about.worries ? ` · worried: “${d.situation.about.worries}”` : ''}</p>
      </>)}
      {tab === 'work' && (d.tasks.length === 0 ? <Empty icon="tasks" title="No tasks yet">Give them one from Assign tasks.</Empty> :
        <ul className="pf-list">{d.tasks.map(t => { const l = dueLabel(t.due, t.status === 'done'); return <li key={t.id}><span className="pf-grow"><b>{t.title}</b><br /><span className="pf-small pf-muted">{t.subject} · by {t.source === 'mentor' ? 'you' : t.by.toLowerCase()} · {t.priority} priority{t.feedback ? ' · feedback given' : ''}</span>{t.studentNote && <span className="pf-small" style={{ display: 'block' }}>They wrote: “{t.studentNote}”</span>}</span><Pill tone={l.tone}>{l.text}</Pill>
          <select className="pf-select" style={{ width: 130 }} aria-label={`Status of ${t.title}`} value={t.status} onChange={e => setStatus(t, e.target.value)}>{Object.entries(ST).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></li>; })}</ul>)}
      {tab === 'sessions' && <>{[...(d.sessions.requested || []), ...d.sessions.upcoming, ...(d.sessions.writeup || [])].map(x => <p key={x.id} className="pf-small pf-row pf-wrap" style={{ gap: 6 }}><StatusPill s={x} role="mentor" /> {x.when || fmtDate(x.date)} {x.topic && `· ${x.topic}`} <Link to={`../sessions?session=${x.id}`}>Open</Link></p>)}
        {d.sessions.history.length === 0 && d.sessions.upcoming.length === 0 ? <p className="pf-muted">No sessions yet. <Link to={`../sessions?student=${d.student.id}`}>Book one</Link>.</p> :
          <div className="pf-timeline">{d.sessions.history.map(h => <div key={h.id} className="pf-tl"><b>{fmtDate(h.date)}</b>{h.topic && <span className="pf-small pf-muted"> · {h.topic}</span>}<p className="pf-small" style={{ margin: '4px 0 0' }}>{h.summary}</p></div>)}</div>}</>}
      {tab === 'notes' && <><form onSubmit={saveNote}><textarea className="pf-input" rows="3" aria-label="New note" placeholder="Add a note" value={note} onChange={e => setNote(e.target.value)} maxLength={2000} />
        <div className="pf-row pf-wrap" style={{ gap: 16, margin: '8px 0' }}><label className="pf-small" style={{ display: 'flex', gap: 8 }}><input type="checkbox" checked={shareStudent} onChange={e => setShareStudent(e.target.checked)} />Share with the student</label>
          <label className="pf-small" style={{ display: 'flex', gap: 8 }}><input type="checkbox" checked={share} onChange={e => setShare(e.target.checked)} />Share with the parent</label></div>
        <button type="submit" className="pf-btn sm" disabled={!note.trim()}>Save note</button></form>
        <ul className="pf-list" style={{ marginTop: 12 }}>{d.notes.map(n => <li key={n.id}><span>{n.title && <><b>{n.title}</b><br /></>}<span style={{ whiteSpace: 'pre-wrap' }}>{n.text}</span><br /><span className="pf-small pf-faint">{fmtShort(n.at)} · {n.kind === 'summary' ? 'weekly summary · ' : ''}{n.sharedWithParent || n.sharedWithStudent ? `shared with ${[n.sharedWithStudent && 'student', n.sharedWithParent && 'parent'].filter(Boolean).join(' and ')}` : 'only you'}</span></span></li>)}{d.notes.length === 0 && <li className="pf-muted">No notes yet.</li>}</ul></>}
    </>
  );
}

export default function LiveStudents() {
  const { data } = usePlatform();
  const [sp, setSp] = useSearchParams();
  const [q, setQ] = useState('');
  const rows = data.students.filter(s => s.name.toLowerCase().includes(q.toLowerCase()));
  const open = data.students.find(s => String(s.id) === sp.get('open') && !s.limited);
  return (
    <>
      <PageHead eyebrow="Students" title="Everyone you mentor">Open a student to see their tasks, sessions, report and your notes.</PageHead>
      <div style={{ marginBottom: 14 }}><input className="pf-input" style={{ maxWidth: 280 }} placeholder="Search students" aria-label="Search students" value={q} onChange={e => setQ(e.target.value)} /></div>
      <Card flush><div className="pf-scroll"><table className="pf-table"><thead><tr><th>Student</th><th>Class</th><th>Tasks</th><th>Assessment</th><th>Parent</th><th>Status</th><th /></tr></thead><tbody>
        {rows.map(s => <tr key={s.id} className={s.limited ? '' : 'click'} onClick={() => !s.limited && setSp({ open: s.id })}>
          <td><div className="pf-row"><Avatar name={s.name} size={34} /><b>{s.name}</b></div></td><td>{gradeLabel(s.grade)}</td>
          {s.limited ? <td colSpan="3" className="pf-muted pf-small">Visible once a parent confirms</td> : <><td style={{ minWidth: 130 }}><Progress value={s.tasks.total ? (s.tasks.done / s.tasks.total) * 100 : 0} label={`${s.name} tasks`} /><span className="pf-small pf-muted">{s.tasks.done}/{s.tasks.total}</span></td><td><Pill tone={A[s.assessment.state][0]}>{A[s.assessment.state][1]}</Pill></td><td><Pill tone={s.parent === 'linked' ? 'leaf' : 'gold'}>{s.parent === 'linked' ? 'Set up' : 'Invited'}</Pill></td></>}
          <td>{s.limited ? <Pill tone="gold">Waiting</Pill> : s.tasks.overdue > 0 ? <Pill tone="coral">{s.tasks.overdue} overdue</Pill> : <Pill tone="leaf">On track</Pill>}</td>
          <td>{!s.limited && <Link className="pf-btn sm ghost" to={`../observe/${s.id}`} onClick={e => e.stopPropagation()}><Icon name="eye" size={13} />Observatory</Link>}</td></tr>)}
        {rows.length === 0 && <tr><td colSpan="7" className="pf-muted" style={{ padding: 24 }}>{data.students.length ? 'No students match.' : 'No students are assigned to you yet.'}</td></tr>}</tbody></table></div></Card>
      <Drawer open={!!open} title={open ? open.name : ''} onClose={() => setSp({})}>{open && <Detail id={open.id} initialTab={sp.get('tab') || 'overview'} />}</Drawer>
    </>
  );
}
