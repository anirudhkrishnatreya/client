import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card, Icon, PageHead, Pill } from '../../ui/kit';
import { errMessage } from '../liveApi';
import Markdown from '../coach/Markdown';
import Board from './Board';
import { TutorPlayer, tutorApi, streamTurn, serverVoice, deviceVoice, silentVoice, listenOnce, browserRecognition, canRecord } from './engine';

// The whiteboard tutor: ask (typed or spoken), and the tutor explains out loud while drawing on the board, step by step. The answer
// streams in, so the first step is drawn and said while the rest is still being written. Cut in at any time with a question.
const LEVELS = [['caveman', 'Caveman', 'The simplest possible words'], ['simple', 'Simple', 'Short sentences, everyday examples'], ['normal', 'Normal', 'At your own level']];
const VOICES = [['server', 'Tutor voice'], ['device', 'This device’s voice'], ['off', 'Captions only']];
const SUGGEST = ['How do plants make their food?', 'Why is the sky blue?', 'What is a fraction?', 'How does the heart pump blood?'];
const EMPTY = { steps: [], scenes: [], current: -1, status: 'idle', stepStart: 0, duration: 0, word: null, meta: null };

/** The handwriting font for the board (loaded only when the tutor opens; Kalam also has Devanagari for Hindi). */
function ensureTutorFont() {
  if (typeof document === 'undefined' || document.getElementById('tutor-font')) return;
  const l = document.createElement('link');
  l.id = 'tutor-font'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&display=swap';
  document.head.appendChild(l);
}

/**
 * "Wrong picture?": after an answer, the student can say a doodle did not fit. The tutor's picture finder learns from it (two
 * students reporting the same picture stop it being drawn for those words), and an admin sees it for review.
 */
function WrongPicture({ sessionId, answer, steps }) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(() => new Set());
  const [note, setNote] = useState('');
  const seen = new Set();
  const pics = steps.slice(answer.from).flatMap(s => s.draw).filter(a => a.type === 'doodle' && !seen.has(a.id) && seen.add(a.id));
  if (!pics.length || !Number.isInteger(answer.turn)) return null;
  const send = async a => {
    setNote('');
    try { await tutorApi.wrongPicture(sessionId, { turn: answer.turn, item: a.id }); setSent(x => new Set(x).add(a.id)); setNote('Thanks. The tutor will learn a better picture for that.'); }
    catch (e) { setNote(errMessage(e, 'That could not be sent. Please try again.')); }
  };
  if (!open) return <button type="button" className="pf-btn sm ghost pf-tb-wrongpic" onClick={() => setOpen(true)}><Icon name="flag" size={13} />Wrong picture?</button>;
  return (
    <div className="pf-tb-wrongpic-row">
      <span className="pf-small pf-muted">Which picture didn’t fit?</span>
      <div className="pf-chip-row">{pics.map(a => <button key={a.id} type="button" className="pf-chip" disabled={sent.has(a.id)} aria-pressed={sent.has(a.id)} onClick={() => send(a)}>{sent.has(a.id) ? '✓ ' : ''}{(a.label || String(a.name).replace(/_/g, ' ')).toLowerCase()}</button>)}</div>
      {note && <span className="pf-small pf-muted" role="status">{note}</span>}
    </div>
  );
}

/** The sentence being said, with the words lit up as they are spoken. */
function Captions({ snap }) {
  const step = snap.current >= 0 ? snap.steps[snap.current] : null;
  const [, tick] = useState(0);
  useEffect(() => {
    if (snap.status !== 'playing') return undefined;
    let id = requestAnimationFrame(function loop() { tick(n => n + 1); id = requestAnimationFrame(loop); });
    return () => cancelAnimationFrame(id);
  }, [snap.status, snap.stepStart]);
  if (!step) return <p className="pf-tb-caption muted">{snap.status === 'waiting' || snap.status === 'starting' ? 'The tutor is thinking…' : ' '}</p>;
  const words = step.say.split(/\s+/);
  let lit;
  if (snap.status === 'done' || snap.status === 'stopped') lit = words.length;
  else if (snap.word !== null && snap.word !== undefined) lit = step.say.slice(0, snap.word + 1).split(/\s+/).length;
  else lit = Math.ceil(Math.min(1, (Date.now() - snap.stepStart) / Math.max(1, snap.duration * 0.92)) * words.length);
  return <p className="pf-tb-caption" aria-live="polite">{words.map((w, i) => <span key={i} className={i < lit ? 'on' : ''}>{w} </span>)}</p>;
}

export default function LiveTutor() {
  const [sp, setSp] = useSearchParams();
  const [home, setHome] = useState(null);
  const [off, setOff] = useState(false);
  const [session, setSession] = useState(null);
  const [snap, setSnap] = useState(EMPTY);
  const [level, setLevel] = useState('simple');
  const [voiceMode, setVoiceMode] = useState(null);
  const [voiceNote, setVoiceNote] = useState('');
  const [text, setText] = useState('');
  const [asked, setAsked] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [listening, setListening] = useState(false);
  const [safety, setSafety] = useState('');
  const [err, setErr] = useState('');
  const [demo, setDemo] = useState(false);
  const [answer, setAnswer] = useState({ turn: null, from: 0 });      // the latest answer: its turn in the session, its first step
  const player = useRef(null);
  const abort = useRef(null);
  const heardRef = useRef(null);
  const ear = useRef(null);
  const language = (home && home.language) || 'english';
  if (!player.current) player.current = new TutorPlayer({ voice: silentVoice(), onChange: setSnap });

  const loadHome = useCallback(() => tutorApi.home().then(h => { setHome(h); return h; }).catch(e => { if (e && e.response && e.response.status === 404) setOff(true); else setErr(errMessage(e)); }), []);
  useEffect(() => { ensureTutorFont(); loadHome(); }, [loadHome]);
  useEffect(() => { if (home && voiceMode === null) setVoiceMode(home.voice.provider !== 'device' ? 'server' : 'device'); }, [home, voiceMode]);

  // the voice in use; a server voice that is not there (or used up today) hands over to this device's
  const voice = useMemo(() => {
    if (!voiceMode) return silentVoice();
    if (voiceMode === 'off') return silentVoice();
    if (voiceMode === 'device') return deviceVoice(language);
    return serverVoice(language, { onFallback: code => { setVoiceMode('device'); setVoiceNote(code === 'VOICE_LIMIT' ? 'Today’s tutor voice is used up, so this device’s voice is speaking. It resets at 5:30 am.' : 'The tutor voice isn’t available right now, so this device’s voice is speaking.'); } });
  }, [voiceMode, language]);
  useEffect(() => { player.current.setVoice(voice); return () => { if (voice.dispose) voice.dispose(); }; }, [voice]);
  useEffect(() => () => { if (abort.current) abort.current.abort(); player.current.reset(); if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel(); }, []);

  const busy = streaming || ['playing', 'paused', 'starting', 'gap', 'between', 'waiting'].includes(snap.status);

  /** Cutting in: the voice stops now, and the next question says how much was heard. */
  const cutIn = () => {
    if (abort.current) { abort.current.abort(); abort.current = null; }
    if (busy) heardRef.current = player.current.cut();
    setStreaming(false);
  };

  const sourceFromUrl = () => {
    if (sp.get('unit')) return { kind: 'video', unitId: sp.get('unit'), t: Number(sp.get('t')) || 0 };
    if (sp.get('step')) return { kind: 'step', unitId: sp.get('step') };
    return null;
  };

  const ask = async (q, via = 'typed') => {
    const question = String(q || '').trim();
    if (!question) return;
    if (busy) cutIn();
    setErr(''); setSafety(''); setText(''); setAsked(question); setDemo(false);
    let s = session;
    try {
      if (!s) { s = await tutorApi.start({ level, language, source: sourceFromUrl() || undefined }); setSession(s); }
    } catch (e) { setErr(errMessage(e, 'The tutor could not start. Please try again.')); return; }
    if (!session) player.current.reset(); else player.current.next();
    const from = player.current.steps.length;
    setAnswer({ turn: null, from });
    const heard = heardRef.current; heardRef.current = null;
    const ctrl = new AbortController(); abort.current = ctrl;
    setStreaming(true);
    let ended = false;
    try {
      await streamTurn(s.id, { text: question, via, ...(Number.isInteger(heard) ? { heard } : {}) }, {
        signal: ctrl.signal,
        onEvent: ev => {
          if (ev.type === 'turn') setAnswer({ turn: ev.i, from });
          else if (ev.type === 'scene' || ev.type === 'step') player.current.add(ev);
          else if (ev.type === 'safety') setSafety(ev.text);
          else if (ev.type === 'error') setErr(ev.message || 'The tutor stopped. Please ask again.');
          else if (ev.type === 'end') { ended = true; player.current.end({ check: ev.check, followups: ev.followups || [], ready: Boolean(ev.ready) }); }
        }
      });
    } catch (e) {
      if (!ctrl.signal.aborted) setErr(errMessage(e, 'The tutor could not answer just now. Please ask again.'));
    } finally {
      if (abort.current === ctrl) abort.current = null;
      if (!ended && !ctrl.signal.aborted) player.current.end(null);
      setStreaming(false);
      loadHome();
    }
  };

  // ?q=… (from "Draw it for me" on a video moment or a step): asked once, then taken out of the address
  const autoAsked = useRef(false);
  useEffect(() => {
    const q = sp.get('q');
    if (!home || !q || autoAsked.current || voiceMode === null) return;
    autoAsked.current = true;
    const next = new URLSearchParams(sp); next.delete('q'); setSp(next, { replace: true });
    ask(q);
  }, [home, voiceMode]);                                       // `ask` reads the latest state itself

  const listen = () => {
    if (listening) { if (ear.current) ear.current.stop(); return; }
    if (busy) cutIn();
    setErr(''); setListening(true); setText('');
    ear.current = listenOnce({ language, server: Boolean(home && home.listen), onPartial: setText, onFinal: t => ask(t, 'spoken'), onError: setErr, onEnd: () => setListening(false) });
  };

  const playDemo = async () => {
    cutIn(); setErr(''); setSafety(''); setSession(null); setAsked('');
    try {
      const lesson = await tutorApi.demo();
      setDemo(true);
      player.current.reset();
      lesson.events.forEach(e => player.current.add(e.kind === 'scene' ? { type: 'scene', title: e.title } : { type: 'step', say: e.say, draw: e.draw }));
      player.current.end({ check: lesson.check, followups: lesson.followups });
    } catch (e) { setErr(errMessage(e)); }
  };

  const openSession = async id => {
    cutIn(); setErr(''); setSafety(''); setDemo(false);
    try {
      const s = await tutorApi.get(id);
      setSession(s); setLevel(s.level);
      const last = s.turns[s.turns.length - 1];
      setAsked(last ? last.asked : '');
      setAnswer({ turn: last ? s.turns.length - 1 : null, from: s.turns.slice(0, -1).flatMap(t => t.events).filter(e => e.kind === 'step').length });
      player.current.load(s.turns.flatMap(t => t.events), last ? { check: last.check, followups: last.followups } : null);
    } catch (e) { setErr(errMessage(e)); }
  };

  const fresh = () => { cutIn(); player.current.reset(); setSession(null); setAsked(''); setSafety(''); setErr(''); setDemo(false); };
  const changeLevel = async l => { setLevel(l); if (session) { try { setSession(await tutorApi.update(session.id, { level: l })); } catch { /* the next session uses it */ } } };

  if (off) return <><PageHead eyebrow="Live tutor" title="Live tutor" /><Card><p style={{ margin: 0 }}>The live tutor isn’t switched on yet.</p></Card></>;
  if (!home) return <><PageHead eyebrow="Live tutor" title="Live tutor" /><p role={err ? 'alert' : 'status'}>{err || 'Loading…'}</p></>;
  const q = home.questions;
  const empty = snap.steps.length === 0 && !busy;
  const meta = snap.status === 'done' ? snap.meta : null;
  const canListen = Boolean(browserRecognition()) || (canRecord() && home.listen);

  return (
    <>
      <PageHead eyebrow="Live tutor" title="Ask, and watch it drawn">
        Your tutor explains out loud while it draws on the board, one step at a time. Cut in any time with a question.
      </PageHead>
      <div className="pf-tutor">
        <Card flush className="pf-tb-card">
          <div className="pf-tb-top">
            <div className="pf-seg" role="radiogroup" aria-label="How simple">
              {LEVELS.map(([id, label, hint]) => <button key={id} type="button" role="radio" aria-checked={level === id} title={hint} className={level === id ? 'on' : ''} onClick={() => changeLevel(id)}>{label}</button>)}
            </div>
            <label className="pf-small pf-tb-voice">Voice{' '}
              <select className="pf-select sm" value={voiceMode || 'device'} onChange={e => { setVoiceNote(''); setVoiceMode(e.target.value); }}>
                {VOICES.filter(([id]) => id !== 'server' || home.voice.provider !== 'device').map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </label>
            <span className="pf-grow" />
            {snap.steps.length > 0 && !busy && <button type="button" className="pf-btn sm ghost" onClick={() => player.current.replay()}><Icon name="repeat" size={14} />Replay</button>}
            {(snap.steps.length > 0 || session) && <button type="button" className="pf-btn sm ghost" onClick={fresh}><Icon name="plus" size={14} />New board</button>}
          </div>

          <div className="pf-tb-stage">
            <Board steps={snap.steps} scenes={snap.scenes} current={snap.current} status={snap.status} duration={snap.duration} stepStart={snap.stepStart} title={session ? session.title : ''} />
            {empty && (
              <div className="pf-tb-empty">
                <b>What should we draw?</b>
                <div className="pf-chip-row">{(sp.get('unit') || sp.get('step') ? ['Explain this part simply', 'Draw how it works'] : SUGGEST).map(s => <button key={s} type="button" className="pf-chip" onClick={() => ask(s)}>{s}</button>)}</div>
                <button type="button" className="pf-btn sm ghost" onClick={playDemo}><Icon name="play" size={14} />Watch a demo lesson</button>
                {!home.live && <span className="pf-small pf-muted">AI is switched off right now: the demo still works.</span>}
              </div>
            )}
          </div>

          <Captions snap={snap} />
          {asked && <p className="pf-small pf-muted pf-tb-asked">You asked: “{asked}”{demo ? '' : ''}</p>}
          {demo && <p className="pf-small pf-muted pf-tb-asked">A demo lesson: no AI was used. Ask your own question below.</p>}
          {safety && <div className="pf-note" role="alert" style={{ margin: '0 16px 12px' }}><Markdown text={safety} /></div>}

          {meta && (meta.check || (meta.followups || []).length > 0) && (
            <div className="pf-tb-after">
              {meta.check && <p style={{ margin: 0 }}><b>Quick check:</b> {meta.check}</p>}
              {(meta.followups || []).length > 0 && <div className="pf-chip-row">{meta.followups.map(f => <button key={f} type="button" className="pf-chip" onClick={() => ask(f)}>{f}</button>)}</div>}
              {meta.ready && <span className="pf-small pf-faint">A ready-made lesson: another student asked this before, so it came at once.</span>}
              {session && !demo && <WrongPicture key={`${session.id}-${answer.turn}`} sessionId={session.id} answer={answer} steps={snap.steps} />}
            </div>
          )}

          <form className="pf-tb-ask" onSubmit={e => { e.preventDefault(); ask(text); }}>
            {canListen && <button type="button" className={`pf-tb-mic${listening ? ' on' : ''}`} onClick={listen} aria-label={listening ? 'Stop listening' : busy ? 'Cut in and talk' : 'Talk'} aria-pressed={listening}><Icon name="mic" size={18} /></button>}
            <input className="pf-input" value={text} onChange={e => setText(e.target.value)} maxLength={800} placeholder={listening ? 'Listening…' : busy ? 'Cut in: type a question' : 'Type instead of talking'} aria-label="Your question" />
            {busy && snap.status === 'playing' && <button type="button" className="pf-btn sm ghost" onClick={() => player.current.pause()} aria-label="Pause">Pause</button>}
            {snap.status === 'paused' && <button type="button" className="pf-btn sm ghost" onClick={() => player.current.resume()} aria-label="Resume">Resume</button>}
            {busy ? <button type="button" className="pf-tb-stop" onClick={cutIn} aria-label="Stop the tutor"><Icon name="x" size={16} /></button>
              : <button type="submit" className="pf-btn sm" disabled={!text.trim()}><Icon name="send" size={14} />Ask</button>}
          </form>
          <div className="pf-tb-foot pf-small pf-muted">
            <span>{q.left} of {q.limit} questions left today</span>
            {voiceMode === 'server' && <span>· {home.voice.left} min of tutor voice left</span>}
            {voiceNote && <span role="status">· {voiceNote}</span>}
            {err && <span role="alert" style={{ color: 'var(--coral)' }}>· {err}</span>}
          </div>
        </Card>

        <aside className="pf-tb-side">
          <Card>
            <b>Your boards</b>
            {home.sessions.length === 0 ? <p className="pf-small pf-muted" style={{ margin: '6px 0 0' }}>Boards you make are kept here for 6 months. Your mentor can read them.</p> : (
              <ul className="pf-list" style={{ marginTop: 8 }}>{home.sessions.map(s => (
                <li key={s.id}><button type="button" className={`pf-tb-row${session && session.id === s.id ? ' on' : ''}`} onClick={() => openSession(s.id)}>
                  <span className="pf-ellipsis"><b>{s.title}</b></span>
                  <span className="pf-small pf-muted">{new Date(s.lastAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {s.questions} question{s.questions === 1 ? '' : 's'}{s.source ? ` · ${s.source.kind === 'video' ? 'from a video' : 'from a step'}` : ''}</span>
                </button></li>))}
              </ul>
            )}
          </Card>
          <Card>
            <b>How to use it</b>
            <ul className="pf-small" style={{ margin: '6px 0 0', paddingLeft: 18 }}>
              <li>Ask about anything you are learning: type, or tap the microphone and talk.</li>
              <li>Cut in whenever you are lost: the tutor stops and answers you.</li>
              <li><Pill tone="grey">Caveman</Pill> makes it as simple as it gets.</li>
            </ul>
          </Card>
        </aside>
      </div>
    </>
  );
}
