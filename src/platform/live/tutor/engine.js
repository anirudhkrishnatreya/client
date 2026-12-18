// The tutor's engine on the page, kept apart from React so it can be tested: the streamed answer (newline JSON from the server),
// the three voices (the server's, this device's, or silent with captions), listening, and the player that keeps drawing and
// speaking in step. The audio is the clock: a step's drawing is timed to its sentence, and the next step starts when it ends.
import api, { API_URL } from '../../../api';
import { ensureDoodles } from './doodles';

export { TUTOR_ENABLED } from './config';
const T = '/v2/me/tutor';
export const tutorApi = {
  home: () => api.get(T).then(r => r.data),
  demo: () => api.get(`${T}/demo`).then(r => r.data.lesson),
  start: body => api.post(`${T}/sessions`, body).then(r => r.data.session),
  get: id => api.get(`${T}/sessions/${id}`).then(r => r.data.session),
  update: (id, body) => api.patch(`${T}/sessions/${id}`, body).then(r => r.data.session),
  remove: id => api.delete(`${T}/sessions/${id}`).then(r => r.data),
  listen: body => api.post(`${T}/listen`, body).then(r => r.data),
  voice: body => api.post(`${T}/voice`, body, { responseType: 'blob' }).then(r => r.data),
  wrongPicture: (id, body) => api.post(`${T}/sessions/${id}/wrong-picture`, body).then(r => r.data)
};

const readCookie = name => (document.cookie.split('; ').find(c => c.startsWith(`${name}=`)) || '').split('=')[1];

/**
 * Asks one question and hands each event to `onEvent` as it arrives. Resolves when the answer ends; rejects with an error shaped
 * like an axios one ({ response: { status, data } }) when the server refuses before answering. `signal` stops it (cutting in).
 */
export async function streamTurn(sessionId, body, { signal, onEvent, fetchImpl = fetch } = {}) {
  const token = localStorage.getItem('im_user_token');
  const headers = { 'content-type': 'application/json', accept: 'application/x-ndjson' };
  if (token && token !== 'cookie') headers.authorization = `Bearer ${token}`;
  const csrf = readCookie('im_csrf'); if (csrf) headers['x-csrf-token'] = csrf;
  const res = await fetchImpl(`${API_URL}${T}/sessions/${sessionId}/turns`, { method: 'POST', headers, body: JSON.stringify(body), credentials: 'include', signal });
  if (!res.ok) {
    let data = {};
    try { data = await res.json(); } catch { /* not JSON */ }
    throw Object.assign(new Error(data.code || `HTTP ${res.status}`), { response: { status: res.status, data } });
  }
  if (!res.body) return;
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  for (;;) {
    let chunk;
    try { chunk = await reader.read(); } catch (e) { if (signal && signal.aborted) return; throw e; }
    if (chunk.done) break;
    buf += decoder.decode(chunk.value, { stream: true });
    let nl;
    while ((nl = buf.indexOf('\n')) !== -1) {
      const line = buf.slice(0, nl).trim(); buf = buf.slice(nl + 1);
      if (!line) continue;
      try { onEvent(JSON.parse(line)); } catch { /* a broken line is skipped */ }
    }
  }
  if (buf.trim()) { try { onEvent(JSON.parse(buf)); } catch { /* ignore */ } }
}

// ── voices ──────────────────────────────────────────────
const LANG = { english: 'en-IN', hindi: 'hi-IN', hinglish: 'en-IN' };
/** How long a sentence takes to say, about 2.6 words a second, for drawing when the real length is not known. */
export const estimateMs = text => Math.max(1800, Math.round((String(text).split(/\s+/).filter(Boolean).length / 2.6) * 1000) + 500);

function timer(ms, onEnd) {
  let left = ms, started = Date.now(), id = setTimeout(onEnd, ms);
  return { stop: () => clearTimeout(id), pause: () => { clearTimeout(id); left -= Date.now() - started; }, resume: () => { started = Date.now(); id = setTimeout(onEnd, Math.max(0, left)); } };
}

/** Captions only: no sound, the sentence stays up for about as long as it would take to say. */
export const silentVoice = () => ({ kind: 'off', prepare: async text => ({ duration: estimateMs(text), play: onEnd => timer(estimateMs(text), onEnd) }) });

/** This device's own voice (free). Prefers an Indian English or Hindi voice when the device has one. */
export function deviceVoice(language = 'english') {
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
  if (!synth || typeof window.SpeechSynthesisUtterance === 'undefined') return silentVoice();
  const pick = () => { const vs = synth.getVoices() || []; const want = LANG[language] || 'en-IN'; return vs.find(v => v.lang === want) || vs.find(v => v.lang && v.lang.startsWith(want.slice(0, 2)) && /India|IN/.test(v.lang + v.name)) || vs.find(v => v.lang && v.lang.startsWith(want.slice(0, 2))) || null; };
  return {
    kind: 'device',
    prepare: async text => ({
      duration: estimateMs(text),
      play: (onEnd, onWord) => {
        const u = new window.SpeechSynthesisUtterance(text);
        const v = pick(); if (v) u.voice = v;
        u.lang = (v && v.lang) || LANG[language] || 'en-IN'; u.rate = 0.98;
        let done = false;
        const finish = () => { if (!done) { done = true; clearTimeout(guard); onEnd(); } };
        u.onend = finish; u.onerror = finish;
        u.onboundary = e => { if (onWord && e.name !== 'sentence') onWord(e.charIndex); };
        // some browsers never fire "end": never wait for longer than twice the expected time
        const guard = setTimeout(finish, estimateMs(text) * 2 + 1500);
        synth.cancel(); synth.speak(u);
        return { stop: () => { done = true; clearTimeout(guard); synth.cancel(); }, pause: () => synth.pause(), resume: () => synth.resume() };
      }
    })
  };
}

/** The server's voice (OpenAI or Sarvam): each sentence is fetched as soon as its step arrives, so it is ready when its turn comes. */
export function serverVoice(language = 'english', { onFallback } = {}) {
  const urls = [];
  let fallback = null;
  return {
    kind: 'server',
    prepare: async text => {
      if (fallback) return fallback.prepare(text);
      let blob;
      try { blob = await tutorApi.voice({ text, language }); }
      catch (e) {
        // no server voice (device voice set, today's minutes used, provider down): this device speaks from now on
        let code = null;
        try { const d = e.response && e.response.data; code = d && (d.code || (d.text && JSON.parse(await d.text()).code)); } catch { /* not JSON */ }
        fallback = deviceVoice(language);
        if (onFallback) onFallback(code);
        return fallback.prepare(text);
      }
      const url = URL.createObjectURL(blob); urls.push(url);
      const audio = new Audio(url);
      audio.preload = 'auto';
      const duration = await new Promise(res => {
        const t = setTimeout(() => res(null), 6000);
        audio.addEventListener('loadedmetadata', () => { clearTimeout(t); res(Number.isFinite(audio.duration) ? Math.round(audio.duration * 1000) : null); }, { once: true });
        audio.addEventListener('error', () => { clearTimeout(t); res(null); }, { once: true });
      });
      return {
        duration: duration || estimateMs(text),
        play: onEnd => {
          let done = false;
          const finish = () => { if (!done) { done = true; onEnd(); } };
          audio.onended = finish; audio.onerror = finish;
          audio.currentTime = 0;
          audio.play().catch(finish);           // blocked autoplay: move on (the captions still show)
          return { stop: () => { done = true; audio.pause(); }, pause: () => audio.pause(), resume: () => { audio.play().catch(finish); } };
        }
      };
    },
    dispose: () => { urls.forEach(u => URL.revokeObjectURL(u)); urls.length = 0; }
  };
}

// ── the player ──────────────────────────────────────────
/**
 * Plays an answer as it streams in. Steps are spoken and drawn one at a time; scenes start clean boards. State goes to `onChange`:
 *   { steps: [{ say, draw, scene }], scenes: [title], current, status: idle|waiting|playing|paused|done, stepStart, duration, word, meta }
 * `current` is the step being said; steps before it are drawn already.
 */
export class TutorPlayer {
  constructor({ voice, onChange, gapMs = 260 }) {
    Object.assign(this, { voice, onChange, gapMs });
    this.reset();
  }
  reset() {
    if (this.handle) this.handle.stop();
    Object.assign(this, { steps: [], scenes: [], current: -1, status: 'idle', streamDone: false, meta: null, handle: null, stepStart: 0, duration: 0, word: null, sceneNow: -1, token: (this.token || 0) + 1, pausedAt: 0 });
    this.emit();
  }
  setVoice(voice) { this.voice = voice; }
  snapshot() { return { steps: this.steps.map(s => ({ say: s.say, draw: s.draw, scene: s.scene })), scenes: [...this.scenes], current: this.current, status: this.status, stepStart: this.stepStart, duration: this.duration, word: this.word, meta: this.meta }; }
  emit() { if (this.onChange) this.onChange(this.snapshot()); }

  /** Before the next answer: it continues on the same board (unless it starts a new scene). */
  next() { this.status = this.current >= 0 ? 'between' : 'idle'; this.streamDone = false; this.meta = null; this.emit(); }

  /** A finished answer, shown whole and still (a session opened again); `replay()` plays it. */
  load(events, meta = null) {
    this.reset();
    events.forEach(ev => {
      if (ev.kind === 'scene' || ev.type === 'scene') { this.scenes.push(ev.title); this.sceneNow = this.scenes.length - 1; return; }
      if (ev.scene) { this.scenes.push(ev.scene); this.sceneNow = this.scenes.length - 1; }
      if (this.sceneNow < 0) { this.scenes.push(''); this.sceneNow = 0; }
      this.steps.push({ say: ev.say, draw: ev.draw || [], scene: this.sceneNow });
    });
    ensureDoodles(this.steps.flatMap(s => s.draw)).catch(() => {});    // the board redraws as packs arrive
    Object.assign(this, { current: this.steps.length - 1, status: 'done', streamDone: true, meta });
    this.emit();
  }

  /** An event from the stream (or a stored lesson). */
  add(ev) {
    if (this.status === 'stopped') return;                      // a late piece of an answer that was cut off
    if (ev.type === 'scene' || ev.kind === 'scene') { this.scenes.push(ev.title); this.sceneNow = this.scenes.length - 1; this.emit(); return; }
    if (ev.type === 'step' || ev.kind === 'step') {
      if (ev.scene) { this.scenes.push(ev.scene); this.sceneNow = this.scenes.length - 1; }
      if (this.sceneNow < 0) { this.scenes.push(''); this.sceneNow = 0; }
      const step = { say: ev.say, draw: ev.draw || [], scene: this.sceneNow };
      step.media = this.voice.prepare(ev.say).catch(() => null);      // fetched now, so it is ready when its turn comes
      step.pics = ensureDoodles(step.draw).catch(() => null);         // its drawings too, while the voice is being made
      this.steps.push(step);
      this.kick();
      this.emit();
    }
  }
  /** The stream ended (with the end event's check and follow-ups). */
  end(meta = null) { this.streamDone = true; this.meta = meta; this.kick(); this.emit(); }

  kick() {
    if (this.status === 'playing' || this.status === 'paused' || this.status === 'starting') return;
    const next = this.current + 1;
    if (next < this.steps.length) { this.play(next); return; }
    const was = this.status;
    this.status = this.streamDone ? 'done' : (this.steps.length || this.current >= 0 ? 'waiting' : 'idle');
    if (this.status !== was) this.emit();
  }

  async play(i) {
    const token = this.token;
    this.status = 'starting';
    const step = this.steps[i];
    if (!step.media) step.media = this.voice.prepare(step.say).catch(() => null);
    // the voice, and the step's drawings (never waited on for more than a moment: a placeholder shows until they come)
    const [media] = await Promise.all([step.media, step.pics ? Promise.race([step.pics, new Promise(res => setTimeout(res, 1500))]) : null]);
    if (token !== this.token || this.status === 'stopped') return;
    this.current = i;
    this.status = 'playing';
    this.duration = (media && media.duration) || estimateMs(step.say);
    this.stepStart = Date.now();
    this.word = null;
    const done = () => { if (token !== this.token || this.current !== i) return; this.handle = null; this.status = 'gap'; setTimeout(() => { if (token !== this.token) return; this.status = 'between'; this.kick(); }, this.gapMs); };
    this.handle = media ? media.play(done, w => { this.word = w; this.emit(); }) : timer(this.duration, done);
    this.emit();
  }

  pause() { if (this.status !== 'playing') return; if (this.handle) this.handle.pause(); this.status = 'paused'; this.pausedAt = Date.now(); this.emit(); }
  resume() { if (this.status !== 'paused') return; if (this.handle) this.handle.resume(); this.stepStart += Date.now() - this.pausedAt; this.status = 'playing'; this.emit(); }

  /**
   * Cutting in: the voice stops at once; steps not yet said are dropped from the board. Returns how many steps were heard.
   */
  cut() {
    const heard = Math.max(0, this.current + 1);
    if (this.handle) this.handle.stop();
    this.handle = null;
    this.token += 1;
    this.steps = this.steps.slice(0, heard);
    this.status = 'stopped';
    this.emit();
    return heard;
  }

  /** Plays the whole answer again from the start (the audio is already here). */
  replay() {
    if (this.handle) this.handle.stop();
    this.token += 1;
    this.current = -1; this.status = 'between';
    this.kick();
  }
}

// ── listening ───────────────────────────────────────────
/** The browser's own speech recognition (free; Chrome, Edge, Safari), or null. */
export const browserRecognition = () => (typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)) || null;
export const canRecord = () => typeof window !== 'undefined' && typeof window.MediaRecorder !== 'undefined' && Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

// Why a listen failed, said plainly. On a Mac the browser itself also needs the microphone in System Settings → Privacy & Security
// → Microphone; when it doesn't have it, the site permission still says "allowed" but no sound comes.
const MAC = typeof navigator !== 'undefined' && /Mac/.test(navigator.platform || navigator.userAgent || '');
const SYSTEM = MAC ? ' On a Mac, also allow your browser in System Settings → Privacy & Security → Microphone.' : '';
export const LISTEN_SAYS = {
  blocked: `The microphone is blocked for this site. Allow it from the icon at the left of the address bar, then try again.${SYSTEM}`,
  nomic: `No microphone was found, or another app is using it.${SYSTEM}`,
  service: 'This browser’s speech service isn’t available. Please type instead.',
  unheard: 'I couldn’t hear that. Try again, or type instead.',
  cannot: 'This browser can’t listen. Please type instead.'
};
// The browser's recognition failed in a way that trying again won't fix (Brave and some other Chromium browsers have no speech
// service; Safari needs Siri or Dictation on): from then on, on this page, the server listens instead.
const BROKEN = new Set(['network', 'service-not-allowed', 'language-not-supported', 'bad-grammar']);
let browserBroken = false;
export const resetListening = () => { browserBroken = false; };

/** Records up to 30 seconds (stopping by itself after a pause once something was said) and the server turns it into text. */
function recordOnce({ language, onPartial, onFinal, onError, onEnd }) {
  let recorder = null, stream = null, started = 0, stopTimer = null, ctx = null, watch = null, stopped = false;
  const chunks = [];
  const stop = () => { stopped = true; clearTimeout(stopTimer); clearInterval(watch); if (recorder && recorder.state === 'recording') recorder.stop(); };
  navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(s => {
    stream = s;
    if (stopped) { s.getTracks().forEach(t => t.stop()); onEnd(); return; }
    recorder = new MediaRecorder(s);
    recorder.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    recorder.onstop = async () => {
      clearInterval(watch);
      stream.getTracks().forEach(t => t.stop());
      if (ctx) ctx.close().catch(() => {});
      const seconds = Math.min(30, Math.max(1, Math.round((Date.now() - started) / 1000)));
      const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
      if (blob.size < 800) { onEnd(); onError(LISTEN_SAYS.unheard); return; }
      onPartial('…');
      try {
        const audio = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(blob); });
        const { text } = await tutorApi.listen({ audio, seconds, language });
        onPartial('');
        onEnd(); if (text) onFinal(text); else onError(LISTEN_SAYS.unheard);
      } catch (e) {
        onPartial(''); onEnd();
        const d = e && e.response && e.response.data;
        onError(d && d.details ? Object.values(d.details).flat().join('. ') : LISTEN_SAYS.unheard);
      }
    };
    started = Date.now();
    recorder.start();
    onPartial('');
    stopTimer = setTimeout(stop, 30000);
    // stop by itself after about 1.5 s of quiet once the student has spoken (tapping the mic again also stops it)
    const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (AC) {
      try {
        ctx = new AC();
        const an = ctx.createAnalyser(); an.fftSize = 1024;
        ctx.createMediaStreamSource(s).connect(an);
        const buf = new Uint8Array(an.fftSize);
        let spoke = false, quietSince = Date.now();
        watch = setInterval(() => {
          an.getByteTimeDomainData(buf);
          let sum = 0; for (let k = 0; k < buf.length; k += 1) { const v = (buf[k] - 128) / 128; sum += v * v; }
          const loud = Math.sqrt(sum / buf.length) > 0.035;
          if (loud) { spoke = true; quietSince = Date.now(); } else if (spoke && Date.now() - quietSince > 1500) stop();
        }, 100);
      } catch { /* no pause detection: tap to stop, or 30 seconds */ }
    }
  }).catch(e => {
    const name = e && e.name;
    onEnd();
    onError(name === 'NotFoundError' || name === 'NotReadableError' || name === 'OverconstrainedError' ? LISTEN_SAYS.nomic : LISTEN_SAYS.blocked);
  });
  return { stop, kind: 'recorder' };
}

/**
 * Listens once. With the browser's recognition, `onPartial` gets the words as they come and `onFinal` the sentence. Without it (or
 * when it turns out not to work here, and `server` says the server can listen), the speech is recorded and the server turns it into
 * text. Returns { stop } to end listening early.
 */
export function listenOnce({ language = 'english', onPartial = () => {}, onFinal, onError, onEnd = () => {}, server = false }) {
  const args = { language, onPartial, onFinal, onError, onEnd };
  const canServer = server && canRecord();
  const R = browserRecognition();
  if (R && !browserBroken) {
    let rec, inner = null, switched = false, final = '';
    const toServer = () => { browserBroken = true; switched = true; };
    try {
      rec = new R();
      rec.lang = LANG[language] || 'en-IN'; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
    } catch {
      if (canServer) { browserBroken = true; return recordOnce(args); }
      onError(LISTEN_SAYS.cannot); onEnd(); return { stop: () => {} };
    }
    rec.onresult = e => {
      let interim = '';
      for (let k = e.resultIndex; k < e.results.length; k += 1) { const t = e.results[k][0].transcript; if (e.results[k].isFinal) final += t; else interim += t; }
      onPartial((final + interim).trim());
    };
    rec.onerror = e => {
      if (e.error === 'aborted' || e.error === 'no-speech') return;
      if (BROKEN.has(e.error) && canServer) { toServer(); return; }
      onError(e.error === 'not-allowed' ? LISTEN_SAYS.blocked : e.error === 'audio-capture' ? LISTEN_SAYS.nomic : BROKEN.has(e.error) ? LISTEN_SAYS.service : LISTEN_SAYS.unheard);
    };
    rec.onend = () => {
      if (switched) { inner = recordOnce(args); return; }                 // carry on listening, through the server this time
      onEnd(); if (final.trim()) onFinal(final.trim());
    };
    try { rec.start(); } catch {
      if (canServer) { browserBroken = true; return recordOnce(args); }
      onError(LISTEN_SAYS.unheard); onEnd(); return { stop: () => {} };
    }
    return { stop: () => { if (inner) inner.stop(); else { switched = false; rec.stop(); } }, get kind() { return inner ? 'recorder' : 'browser'; } };
  }
  if (canServer) return recordOnce(args);
  onError(LISTEN_SAYS.cannot); onEnd(); return { stop: () => {} };
}
