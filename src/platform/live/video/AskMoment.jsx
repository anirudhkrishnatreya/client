import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon, Pill } from '../../ui/kit';
import { coachApi, videoApi, errMessage } from '../liveApi';
import Markdown from '../coach/Markdown';
import { canCapture, captureFrame, fileToShot, mmss, parseTime } from './youtube';
import { TUTOR_ENABLED } from '../tutor/config';

// "Ask about this moment": the student pauses the lesson video and asks about what is being explained right then. The server
// answers from what the video says and shows around that second (once the coach has watched it), from a screenshot when they
// add one, or from the topic, and says which. Every answer can point back to the stretch worth rewatching.
const MAX_TEXT = 1500;

/** What an answer rested on, said plainly, so a student knows how far to trust it. */
export function basisLine(moment) {
  if (!moment || moment.clarify) return null;
  const at = mmss(moment.t);
  const withShot = moment.basis === 'video+screenshot' ? ' and your screenshot' : '';
  if (moment.basis === 'video' || moment.basis === 'video+screenshot') return moment.covered ? `From what the video says and shows around ${at}${withShot}.` : `I couldn’t find this exact thing in the video around ${at}, so this comes from the topic.`;
  if (moment.basis === 'screenshot') return moment.covered ? 'From your screenshot.' : 'From the topic: your screenshot didn’t show it clearly.';
  return `I haven’t been able to watch this part of the video yet, so this comes from the topic. A screenshot helps me see what you see.`;
}

function readingNote(tl) {
  if (!tl) return null;
  if (tl.status === 'ready') return 'The coach has watched this video, so it knows what is said and shown at this moment.';
  if (tl.reading && ['queued', 'reading', 'failed'].includes(tl.status)) return 'The coach is still watching this video. Until it has, add a screenshot so it can see what you see.';
  return 'The coach hasn’t watched this video, so add a screenshot for an exact answer.';
}

function Reply({ m, chatId, unitId, asked, onChat, onSeek, onAgain, last }) {
  const [err, setErr] = useState('');
  const rate = async v => { setErr(''); try { onChat((await coachApi.feedback(chatId, m.i, m.feedback === v ? null : v)).chat); } catch (x) { setErr(errMessage(x)); } };
  const mo = m.moment;
  const line = basisLine(mo);
  return (
    <div className={`pf-cmsg coach${m.kind === 'safety' ? ' safety' : ''}`}>
      <span className="pf-cavatar" aria-hidden="true"><Icon name="sparkles" size={15} /></span>
      <div className="pf-grow" style={{ minWidth: 0 }}>
        <div className="pf-cbub">
          <Markdown text={m.text} />
          {line && <p className={`pf-small pf-moment-basis ${mo.covered ? '' : 'weak'}`}>{line}</p>}
          {mo && mo.rewatch && <button type="button" className="pf-btn sm ghost pf-moment-rewatch" onClick={() => onSeek(mo.rewatch.from)}><Icon name="repeat" size={14} />Watch {mmss(mo.rewatch.from)}–{mmss(mo.rewatch.to)} again</button>}
          {mo && TUTOR_ENABLED && unitId && <Link className="pf-btn sm ghost pf-moment-rewatch" to={`/platform/student/tutor?unit=${encodeURIComponent(unitId)}&t=${mo.t}&q=${encodeURIComponent(asked || 'Draw and explain what is happening at this moment')}`}><Icon name="board" size={14} />Draw it for me</Link>}
        </div>
        {mo && <div className="pf-crate">
          <button type="button" aria-label="Helpful" aria-pressed={m.feedback === 'up'} onClick={() => rate('up')}>👍</button>
          <button type="button" aria-label="Not helpful" aria-pressed={m.feedback === 'down'} onClick={() => rate('down')}>👎</button>
          {err && <span className="pf-small">{err}</span>}
        </div>}
        {last && mo && (m.followups || []).length > 0 && <div className="pf-chip-row" style={{ marginTop: 6 }}>{m.followups.map(f => <button key={f} type="button" className="pf-chip" onClick={() => onAgain(f, mo.t)}>{f}</button>)}</div>}
      </div>
    </div>
  );
}

/**
 * @param unit    the step, with its video (unit.video.askable is true)
 * @param player  a ref to the Player: ready(), time(), pause(), seek(), element()
 * @param pausedAt the second the student last paused at (from the Player), or null
 */
export default function AskMoment({ unit, player, pausedAt = null }) {
  const [state, setState] = useState(null);          // { chat, allowance, timeline }
  const [gone, setGone] = useState(false);
  const [draft, setDraft] = useState(null);          // { t, manual, timeText }
  const [text, setText] = useState('');
  const [shot, setShot] = useState(null);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const box = useRef(null), log = useRef(null), file = useRef(null);
  const v = unit.video;

  useEffect(() => {
    let live = true;
    videoApi.open(unit.id).then(r => { if (live) setState(r); }).catch(e => { if (live && e && e.response && e.response.status === 404) setGone(true); });
    return () => { live = false; };
  }, [unit.id]);
  useEffect(() => { if (draft && box.current) box.current.focus(); }, [draft && draft.t]);
  useEffect(() => { const el = log.current; if (el) el.scrollTop = el.scrollHeight; }, [state && state.chat, busy]);
  if (gone) return null;

  const p = player.current;
  const begin = () => {
    const live = p && p.ready();
    const now = live ? p.time() : null;
    if (live) p.pause();
    const t = Math.floor(now ?? pausedAt ?? v.start ?? 0);
    setDraft({ t, manual: !live, timeText: mmss(t) });
    setErr('');
  };
  const nudge = d => setDraft(x => { const t = Math.max(0, x.t + d); return { ...x, t, timeText: mmss(t) }; });
  const seek = sec => { if (p && p.ready()) { p.seek(sec); const el = p.element(); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } };
  const takeFile = async f => { setErr(''); try { setShot(await fileToShot(f)); } catch (x) { setErr(x.message); } };
  const capture = async () => {
    setErr(''); setBusy('capture');
    try { setShot(await captureFrame(p && p.element())); }
    catch (x) { if (!x || x.name !== 'NotAllowedError') setErr('The screen could not be captured. Add a screenshot instead.'); }
    finally { setBusy(''); }
  };
  const onPaste = e => {
    const item = [...((e.clipboardData && e.clipboardData.items) || [])].find(i => i.type && i.type.startsWith('image/'));
    if (item) { e.preventDefault(); takeFile(item.getAsFile()); }
  };

  const send = async (q, at) => {
    const question = String(q || '').trim();
    if (!question || busy) return;
    setBusy('ask'); setErr('');
    try {
      const r = await videoApi.ask(unit.id, { t: at, text: question, ...(shot ? { image: shot } : {}) });
      setState(s => ({ ...s, ...r }));
      setText(''); setShot(null); setDraft(null);
    } catch (x) { setErr(errMessage(x, 'The coach could not answer just now. Please ask again.')); }
    finally { setBusy(''); }
  };
  const submit = e => {
    e.preventDefault();
    const at = draft.manual ? parseTime(draft.timeText) : draft.t;
    if (at === null || at === undefined) { setErr('Write the time like 7:42.'); return; }
    send(text, at);
  };

  const chat = state && state.chat;
  const msgs = chat ? chat.messages : [];
  const a = state && state.allowance;
  const asks = msgs.filter(m => m.role === 'student').length;
  return (
    <div className="pf-moment" aria-label="Ask about this video">
      {!draft && (
        <div className="pf-row pf-wrap pf-moment-bar">
          <button type="button" className="pf-btn sm" onClick={begin}><Icon name="sparkles" size={14} />{pausedAt !== null ? `Ask about ${mmss(pausedAt)}` : 'Ask about this moment'}</button>
          <span className="pf-small pf-muted">Pause anywhere and ask about what is being explained right then.</span>
          {chat && <Link className="pf-small" to={`/platform/student/coach?tab=coach&chat=${chat.id}`}>{asks} question{asks === 1 ? '' : 's'} on this video · open in the coach</Link>}
        </div>
      )}

      {msgs.length > 0 && (
        <div className="pf-moment-log" ref={log} aria-live="polite">
          {msgs.map((m, k) => (m.role === 'student'
            ? <div key={m.i} className="pf-cmsg me"><div className="pf-cbub">{m.moment && <button type="button" className="pf-moment-at" onClick={() => seek(m.moment.t)} aria-label={`Go to ${mmss(m.moment.t)} in the video`}>{mmss(m.moment.t)}</button>}{m.text}{m.moment && m.moment.image && <span className="pf-small pf-muted"> · with a screenshot</span>}</div></div>
            : <Reply key={m.i} m={m} chatId={chat.id} unitId={unit.id} asked={(msgs[k - 1] && msgs[k - 1].role === 'student' && msgs[k - 1].text) || ''} onChat={c => setState(s => ({ ...s, chat: c }))} onSeek={seek} onAgain={(f, at) => send(f, at)} last={k === msgs.length - 1} />))}
          {busy === 'ask' && <p className="pf-small pf-muted" role="status">The coach is looking at that moment…</p>}
        </div>
      )}

      {draft && (
        <form className="pf-moment-form" onSubmit={submit} onPaste={onPaste}>
          <div className="pf-row pf-wrap" style={{ gap: 8, alignItems: 'center' }}>
            {draft.manual
              ? <label className="pf-small" htmlFor={`at-${unit.id}`}>Where did you pause? <input id={`at-${unit.id}`} className="pf-input pf-moment-time" inputMode="numeric" value={draft.timeText} onChange={e => setDraft(x => ({ ...x, timeText: e.target.value }))} placeholder="7:42" /></label>
              : <>
                <b>Asking about <span className="pf-moment-t">{mmss(draft.t)}</span></b>
                <button type="button" className="pf-btn sm ghost" onClick={() => nudge(-5)} aria-label="5 seconds earlier">−5s</button>
                <button type="button" className="pf-btn sm ghost" onClick={() => nudge(5)} aria-label="5 seconds later">+5s</button>
              </>}
          </div>
          <label className="pf-label" htmlFor={`q-${unit.id}`}>Your question</label>
          <textarea id={`q-${unit.id}`} ref={box} className="pf-textarea" rows={3} maxLength={MAX_TEXT} value={text} onChange={e => setText(e.target.value)}
            placeholder="For example: Why did the sign change here? What does this symbol mean?"
            onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit(e); }} />
          <div className="pf-row pf-wrap pf-moment-shot">
            {shot
              ? <span className="pf-row" style={{ gap: 8 }}><img src={shot} alt="Your screenshot" className="pf-moment-thumb" /><button type="button" className="pf-btn sm ghost" onClick={() => setShot(null)}>Remove</button></span>
              : <>
                {canCapture() && <button type="button" className="pf-btn sm ghost" disabled={busy === 'capture'} onClick={capture}><Icon name="camera" size={14} />{busy === 'capture' ? 'Capturing…' : 'Capture the screen'}</button>}
                <button type="button" className="pf-btn sm ghost" onClick={() => file.current && file.current.click()}><Icon name="plus" size={14} />Add a screenshot</button>
                <input ref={file} type="file" accept="image/*" hidden onChange={e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) takeFile(f); }} />
                <span className="pf-small pf-faint">or paste one here</span>
              </>}
          </div>
          {readingNote(state && state.timeline) && <p className="pf-small pf-muted" style={{ margin: 0 }}>{readingNote(state.timeline)}</p>}
          <div className="pf-row pf-wrap" style={{ gap: 8, alignItems: 'center' }}>
            <button type="submit" className="pf-btn sm" disabled={busy !== '' || !text.trim()}>{busy === 'ask' ? 'Asking…' : 'Ask'}</button>
            <button type="button" className="pf-btn sm ghost" disabled={busy === 'ask'} onClick={() => { setDraft(null); setErr(''); }}>Cancel</button>
            {a && <Pill tone={a.left <= 3 ? 'gold' : 'grey'}>{a.left} left today</Pill>}
          </div>
        </form>
      )}
      {err && <p className="pf-small" role="alert" style={{ color: 'var(--coral)', margin: '6px 0 0' }}>{err}</p>}
    </div>
  );
}
