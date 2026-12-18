import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

const calls = [];
let routes = {};
vi.mock('../../../api', () => {
  const handle = method => (url, body) => {
    calls.push({ method, url, body });
    const key = `${method} ${url}`;
    if (!(key in routes)) return Promise.reject(Object.assign(new Error(`no route ${key}`), { response: { status: 404, data: { code: 'NOT_FOUND' } } }));
    const out = typeof routes[key] === 'function' ? routes[key](body) : routes[key];
    return Promise.resolve(out).then(v => (v instanceof Error ? Promise.reject(v) : { data: v }));
  };
  return { API_URL: '/api', default: { get: handle('get'), post: handle('post'), put: handle('put'), patch: handle('patch'), delete: handle('delete') } };
});

import { drawingOf, knownCount, loadPack, packsFor, ensureDoodles, forgetPacks, HAND_DOODLES } from './doodles';
import { CORE_DOODLES, LIBRARY_VERSION } from './doodles.core';
import { cellRect, wrap, marksFor, linkMarks, titleMarks, W, H } from './layout';
import { TutorPlayer, streamTurn, estimateMs, listenOnce, resetListening, LISTEN_SAYS } from './engine';
import { stepMarks, schedule } from './Board';
import LiveTutor from './LiveTutor';

const STEPS = [
  { type: 'scene', title: 'Why the sky is blue' },
  { type: 'step', say: 'Sunlight is all colours mixed.', draw: [{ type: 'doodle', id: 'sun', at: 'A1', name: 'sun', label: 'SUNLIGHT' }] },
  { type: 'step', say: 'Air is full of tiny bits.', draw: [{ type: 'dots', id: 'air', at: 'B2', label: 'AIR', count: 8 }, { type: 'arrow', from: 'sun', to: 'air' }] },
  { type: 'step', say: 'Blue bounces the most.', draw: [{ type: 'box', id: 'blue', at: 'C2', text: 'BLUE SCATTERS' }, { type: 'bubble', on: 'blue', text: 'BOING!' }, { type: 'highlight', on: 'blue' }] }
];

// The packs on disk, served to the store the way the site would serve them.
const PACKS = path.resolve(__dirname, '../../../../public/doodles');
const diskFetch = (seen = []) => async url => {
  seen.push(url);
  const file = path.join(PACKS, url.replace(/^.*\/doodles\//, ''));
  if (!fs.existsSync(file)) return { ok: false, status: 404, json: async () => ({}) };
  return { ok: true, status: 200, json: async () => JSON.parse(fs.readFileSync(file, 'utf8')) };
};

describe('the doodles and the board geometry', () => {
  const server = path.resolve(__dirname, '../../../../../server/services/tutor/doodles.json');
  const lib = fs.existsSync(server) ? JSON.parse(fs.readFileSync(server, 'utf8')) : null;
  afterEach(() => forgetPacks());

  it.skipIf(!lib)('every doodle the server may name is shipped or in the pack it names, and the builds match', async () => {
    expect(lib.doodles.length).toBeGreaterThanOrEqual(1000);
    expect(lib.version).toBe(LIBRARY_VERSION);
    const files = JSON.parse(fs.readFileSync(path.join(PACKS, 'files.json'), 'utf8'));
    expect(files.version).toBe(LIBRARY_VERSION);
    lib.doodles.forEach(d => {
      if (d.style === 'hand') { expect(HAND_DOODLES[d.id], d.id).toBeTruthy(); return; }
      expect(d.pack, d.id).toMatch(/^[a-z]+-\d+\.[0-9a-f]{10}$/);
      expect(files.files).toContain(`${d.pack}.json`);
      if (d.core) expect(CORE_DOODLES[d.id], d.id).toBeTruthy();
    });
    const packs = [...new Set(lib.doodles.map(d => d.pack).filter(Boolean))];
    await Promise.all(packs.map(p => loadPack(p, { fetchImpl: diskFetch() })));
    lib.doodles.forEach(d => expect(drawingOf(d.id), d.id).toBeTruthy());
    expect(knownCount()).toBe(lib.doodles.length);
  });

  it('a pack loads once, only for doodles not here yet, and a bad name or a failed load does no harm', async () => {
    const seen = [];
    const fetchImpl = diskFetch(seen);
    const file = fs.readdirSync(PACKS).find(f => /^physics-1\.[0-9a-f]{10}\.json$/.test(f));
    const pack = file.replace(/\.json$/, '');
    const name = Object.keys(JSON.parse(fs.readFileSync(path.join(PACKS, file), 'utf8'))).find(n => !CORE_DOODLES[n] && !HAND_DOODLES[n]);
    const draw = [{ type: 'doodle', name, pack }, { type: 'doodle', name: 'sun' }, { type: 'box', text: 'x' }];
    expect(drawingOf(name)).toBeNull();
    expect(packsFor(draw)).toEqual([pack]);
    await Promise.all([ensureDoodles(draw, { fetchImpl }), ensureDoodles(draw, { fetchImpl })]);
    expect(seen).toEqual([`/doodles/${file}`]);
    expect(drawingOf(name)).toBeTruthy();
    expect(packsFor(draw)).toEqual([]);
    expect(await loadPack('../../etc/passwd', { fetchImpl })).toBe(false);
    vi.useFakeTimers();
    try {
      const gone = loadPack('maths-9.0123456789', { fetchImpl });
      await vi.advanceTimersByTimeAsync(500);
      expect(await gone).toBe(false);
    } finally { vi.useRealTimers(); }
    expect(seen.filter(u => u.includes('maths-9'))).toHaveLength(2);
  });

  it('a doodle whose drawing has not come yet is a light ring with its label', () => {
    const marks = marksFor({ type: 'doodle', id: 'x', at: 'B2', name: 'not_loaded_yet', label: 'MAGNET' });
    expect(marks.filter(m => m.kind === 'path').every(m => m.stroke === '#c9cfdb')).toBe(true);
    expect(marks.some(m => m.kind === 'path')).toBe(true);
    expect(marks.find(m => m.kind === 'text').lines[0]).toBe('MAGNET');
  });

  it('cells tile the board under the title; wide things take two; text wraps by words', () => {
    expect(cellRect('A1')).toEqual({ x: 0, y: 78, w: 250, h: (H - 78) / 3 });
    expect(cellRect('d3')).toMatchObject({ x: 750, w: 250 });
    expect(cellRect('B3', true).w).toBe(500);
    expect(cellRect('D1', true).w).toBe(250);
    expect(wrap('light plus water plus carbon dioxide', 12)).toEqual(['light plus', 'water plus', 'carbon', 'dioxide']);
  });

  it('every doodle and every kind of thing turns into marks inside the board', () => {
    Object.keys({ ...CORE_DOODLES, ...HAND_DOODLES }).forEach(name => {
      const marks = marksFor({ type: 'doodle', id: name, at: 'B2', name, label: name });
      expect(marks.filter(m => m.kind === 'path').length).toBeGreaterThan(0);
      expect(marks.find(m => m.kind === 'text').lines[0]).toBe(name.toUpperCase().replace(/_/g, '_'));
    });
    const kinds = [
      { type: 'text', id: 't', at: 'A1', text: 'Big idea', size: 'big' }, { type: 'box', id: 'b', at: 'A1', text: 'SUGAR' }, { type: 'circle', id: 'c', at: 'A1', text: 'O2' },
      { type: 'equation', id: 'e', at: 'A1', text: 'x + 1 = 2', wide: true }, { type: 'list', id: 'l', at: 'A1', items: ['one', 'two'] },
      { type: 'flow', id: 'f', at: 'A1', count: 5, label: 'BLOOD' }, { type: 'pile', id: 'p', at: 'A1', count: 10 }, { type: 'dots', id: 'd', at: 'A1', count: 6 }, { type: 'bars', id: 'r', at: 'A1', values: [1, 3, 2], labels: ['a', 'b', 'c'] }
    ];
    kinds.forEach(k => {
      const marks = marksFor(k);
      expect(marks.length).toBeGreaterThan(0);
      marks.filter(m => m.kind === 'text').forEach(m => { expect(m.x).toBeGreaterThanOrEqual(0); expect(m.x).toBeLessThanOrEqual(W); });
    });
  });

  it('arrows, bubbles, rings and crosses join things already on the board; a missing one draws nothing', () => {
    const items = new Map([['sun', { type: 'doodle', id: 'sun', at: 'A1' }], ['air', { type: 'dots', id: 'air', at: 'B2' }]]);
    expect(linkMarks({ type: 'arrow', from: 'sun', to: 'air', label: 'light' }, items).find(m => m.kind === 'text').lines).toEqual(['light']);
    expect(linkMarks({ type: 'arrow', from: 'sun', to: 'ghost' }, items)).toEqual([]);
    const bubble = linkMarks({ type: 'bubble', on: 'air', text: 'AH! POISON!' }, items);
    expect(bubble.find(m => m.kind === 'text').lines).toEqual(['AH! POISON!']);
    expect(linkMarks({ type: 'highlight', on: 'air' }, items).length).toBeGreaterThan(0);
    expect(titleMarks('Why the sky is blue')[0].lines).toEqual(['Why the sky is blue']);
  });

  it('a step is drawn over most of its sentence, thing after thing', () => {
    const groups = stepMarks({ draw: STEPS[2].draw }, new Map([['sun', STEPS[1].draw[0]]]));
    expect(groups).toHaveLength(2);
    const t = schedule(groups, 4000);
    expect(t[0][0].delay).toBe(0);
    expect(t[1][0].delay).toBeGreaterThan(t[0][0].delay);
    expect(Math.max(...t.flat().map(x => x.delay + x.dur))).toBeLessThanOrEqual(4000 * 0.85 + 1);
  });
});

/** A voice that "speaks" each sentence in 100 ms. */
const quickVoice = () => ({ kind: 'test', prepare: vi.fn(async text => ({ duration: 100, play: onEnd => { const id = setTimeout(onEnd, 100); return { stop: () => clearTimeout(id), pause: () => clearTimeout(id), resume: () => setTimeout(onEnd, 50) }; } })) });

describe('the player', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('says and draws one step at a time as they stream in, waits for more, and ends with the check', async () => {
    const states = [];
    const voice = quickVoice();
    const p = new TutorPlayer({ voice, onChange: s => states.push(s), gapMs: 10 });
    p.add(STEPS[0]); p.add(STEPS[1]);
    expect(voice.prepare).toHaveBeenCalledWith('Sunlight is all colours mixed.');
    await vi.advanceTimersByTimeAsync(1);
    expect(p.snapshot()).toMatchObject({ current: 0, status: 'playing', scenes: ['Why the sky is blue'] });
    await vi.advanceTimersByTimeAsync(120);
    expect(p.snapshot().status).toBe('waiting');                       // step 1 said; step 2 not here yet
    p.add(STEPS[2]); p.add(STEPS[3]);
    await vi.advanceTimersByTimeAsync(1);
    expect(p.snapshot().current).toBe(1);
    p.end({ check: 'Which colour bounces most?', followups: [] });
    await vi.advanceTimersByTimeAsync(400);
    expect(p.snapshot()).toMatchObject({ current: 2, status: 'done', meta: { check: 'Which colour bounces most?' } });
  });

  it('cutting in stops the voice, drops what was not said, and ignores the rest of that answer; the next answer goes on', async () => {
    const p = new TutorPlayer({ voice: quickVoice(), onChange: () => {}, gapMs: 10 });
    STEPS.forEach(s => p.add(s));
    await vi.advanceTimersByTimeAsync(130);
    expect(p.snapshot().current).toBe(1);
    expect(p.cut()).toBe(2);
    expect(p.snapshot().steps).toHaveLength(2);
    p.add({ type: 'step', say: 'late', draw: [] });
    expect(p.snapshot().steps).toHaveLength(2);
    p.next();
    p.add({ type: 'step', say: 'Here is your answer.', draw: [] });
    await vi.advanceTimersByTimeAsync(1);
    expect(p.snapshot()).toMatchObject({ current: 2, status: 'playing' });
  });

  it('a stored answer is shown whole and still; replay plays it again from the start', async () => {
    const voice = quickVoice();
    const p = new TutorPlayer({ voice, onChange: () => {}, gapMs: 10 });
    p.load(STEPS.map(s => (s.type === 'scene' ? { kind: 'scene', title: s.title } : { kind: 'step', say: s.say, draw: s.draw })), { check: 'Q?' });
    expect(p.snapshot()).toMatchObject({ current: 2, status: 'done' });
    expect(voice.prepare).not.toHaveBeenCalled();                      // no voice fetched until it is played
    p.replay();
    await vi.advanceTimersByTimeAsync(1);
    expect(p.snapshot()).toMatchObject({ current: 0, status: 'playing' });
    p.pause();
    expect(p.snapshot().status).toBe('paused');
    p.resume();
    await vi.advanceTimersByTimeAsync(500);
    expect(p.snapshot().status).toBe('done');
  });

  it('a sentence takes about as long as it would to say', () => {
    expect(estimateMs('one two three')).toBe(1800);
    expect(estimateMs('one two three four five six seven eight nine ten eleven twelve thirteen')).toBe(5500);
  });
});

/** A response whose body arrives in the given chunks. */
const streamed = (chunks, status = 200) => ({ ok: status < 400, status, json: async () => JSON.parse(chunks.join('')), body: new ReadableStream({ start(c) { const e = new TextEncoder(); chunks.forEach(x => c.enqueue(e.encode(x))); c.close(); } }) });

describe('reading the streamed answer', () => {
  it('lines split across chunks are put back together; broken lines are skipped', async () => {
    localStorage.setItem('im_user_token', 'TOKEN');
    const seen = [];
    const fetchImpl = vi.fn(async () => streamed(['{"type":"turn","i":0}\n{"type":"sce', 'ne","title":"X"}\nnot json\n', '{"type":"end","check":null,"followups":[]}']));
    await streamTurn('s1', { text: 'Why?' }, { onEvent: e => seen.push(e.type), fetchImpl });
    expect(seen).toEqual(['turn', 'scene', 'end']);
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe('/api/v2/me/tutor/sessions/s1/turns');
    expect(init.headers.authorization).toBe('Bearer TOKEN');
    expect(JSON.parse(init.body)).toEqual({ text: 'Why?' });
  });
  it('a refusal before the answer comes back like any other API error', async () => {
    const fetchImpl = async () => streamed(['{"code":"TUTOR_LIMIT","details":{"tutor":"You have used today’s 15 whiteboard questions."}}'], 429);
    await expect(streamTurn('s1', { text: 'Why?' }, { onEvent: () => {}, fetchImpl })).rejects.toMatchObject({ response: { status: 429, data: { code: 'TUTOR_LIMIT' } } });
  });
});

describe('listening', () => {
  // a fake browser recognition that fails with `error` (or hears `heard`), a fake microphone and recorder
  const fakeRecognition = ({ error, heard }) => class {
    start() { setTimeout(() => { if (error) this.onerror({ error }); else this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: heard }], { isFinal: true })] }); this.onend(); }, 0); }
    stop() { this.onend(); }
  };
  class FakeRecorder {
    constructor() { this.state = 'inactive'; this.mimeType = 'audio/webm'; }
    start() { this.state = 'recording'; }
    stop() { this.state = 'inactive'; this.ondataavailable({ data: new Blob([new Uint8Array(4000)], { type: 'audio/webm' }) }); this.onstop(); }
  }
  let saved;
  beforeEach(() => {
    calls.length = 0; resetListening();
    saved = { SR: window.SpeechRecognition, WSR: window.webkitSpeechRecognition, MR: window.MediaRecorder, md: navigator.mediaDevices, AC: window.AudioContext };
    window.MediaRecorder = FakeRecorder; window.AudioContext = undefined;
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: vi.fn(async () => ({ getTracks: () => [{ stop() {} }] })) } });
  });
  afterEach(() => {
    window.SpeechRecognition = saved.SR; window.webkitSpeechRecognition = saved.WSR; window.MediaRecorder = saved.MR; window.AudioContext = saved.AC;
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: saved.md });
  });
  const run = opts => {
    const got = { errors: [], final: null, ended: 0 };
    const done = new Promise(res => {
      got.ear = listenOnce({ server: true, ...opts, onError: m => { got.errors.push(m); setTimeout(res, 0); }, onFinal: t => { got.final = t; res(); }, onEnd: () => { got.ended += 1; } });
    });
    return { got, done };
  };

  it('the browser hears it itself when it can', async () => {
    window.SpeechRecognition = fakeRecognition({ heard: 'why is the sky blue' });
    const { got, done } = run();
    await done;
    expect(got.final).toBe('why is the sky blue');
    expect(calls.some(c => c.url.endsWith('/listen'))).toBe(false);
  });

  it('when the browser’s speech service fails (Brave, no network to it), it carries on through the server, and keeps doing so', async () => {
    routes['post /v2/me/tutor/listen'] = { success: true, text: 'what is a cell' };
    window.SpeechRecognition = fakeRecognition({ error: 'network' });
    const first = run();
    await waitFor(() => expect(navigator.mediaDevices.getUserMedia).toHaveBeenCalled());
    await new Promise(r => setTimeout(r, 0));
    first.got.ear.stop();
    await first.done;
    expect(first.got.errors).toEqual([]);
    expect(first.got.final).toBe('what is a cell');
    expect(calls.find(c => c.url === '/v2/me/tutor/listen').body).toMatchObject({ language: 'english', audio: expect.stringMatching(/^data:audio\/webm;base64,/) });
    const second = run();                                       // the next time it goes straight to the server
    expect(second.got.ear.kind).toBe('recorder');
  });

  it('without a server to fall back on, the reason is said plainly; a blocked or missing microphone says how to fix it', async () => {
    window.SpeechRecognition = fakeRecognition({ error: 'network' });
    const a = run({ server: false });
    await a.done;
    expect(a.got.errors).toEqual([LISTEN_SAYS.service]);
    window.SpeechRecognition = fakeRecognition({ error: 'not-allowed' });
    const b = run();
    await b.done;
    expect(b.got.errors).toEqual([LISTEN_SAYS.blocked]);
    window.SpeechRecognition = undefined; window.webkitSpeechRecognition = undefined;
    navigator.mediaDevices.getUserMedia = vi.fn(async () => { throw Object.assign(new Error('x'), { name: 'NotFoundError' }); });
    const c = run();
    await c.done;
    expect(c.got.errors).toEqual([LISTEN_SAYS.nomic]);
  });

  it('a server refusal (today’s limit) is passed on as the server said it', async () => {
    routes['post /v2/me/tutor/listen'] = Object.assign(new Error('x'), { response: { status: 429, data: { code: 'TUTOR_LIMIT', details: { voice: 'You have used today’s listening.' } } } });
    window.SpeechRecognition = undefined; window.webkitSpeechRecognition = undefined;
    const { got, done } = run();
    await waitFor(() => expect(navigator.mediaDevices.getUserMedia).toHaveBeenCalled());
    await new Promise(r => setTimeout(r, 0));
    got.ear.stop();
    await done;
    expect(got.errors).toEqual(['You have used today’s listening.']);
  });
});

describe('the tutor page', () => {
  const HOME = { success: true, questions: { limit: 15, used: 0, left: 15 }, voice: { provider: 'device', minutes: 20, usedMinutes: 0, left: 20 }, listen: 'openai', language: 'english', live: true, sessions: [] };
  const answer = STEPS.map(s => `${JSON.stringify(s)}\n`).concat(`${JSON.stringify({ type: 'end', check: 'Which colour bounces the most?', followups: ['Why are sunsets red?'] })}\n`);
  let fetchSpy;
  beforeEach(() => {
    calls.length = 0;
    routes = { 'get /v2/me/tutor': HOME, 'post /v2/me/tutor/sessions': body => ({ session: { id: 's1', title: 'Whiteboard', level: body.level, language: 'english', source: null, turns: [] } }) };
    fetchSpy = vi.spyOn(global, 'fetch').mockImplementation(async () => streamed(['{"type":"turn","i":0}\n', ...answer]));
  });
  afterEach(() => { fetchSpy.mockRestore(); vi.useRealTimers(); });
  const show = (url = '/platform/student/tutor') => render(<MemoryRouter initialEntries={[url]}><LiveTutor /></MemoryRouter>);

  it('asks, draws the answer on the board with captions, then shows the quick check and follow-ups', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    show();
    await userEvent.click(await screen.findByRole('radio', { name: 'Caveman' }));
    await userEvent.type(screen.getByLabelText('Your question'), 'Why is the sky blue?');
    await userEvent.click(screen.getByRole('button', { name: 'Ask' }));
    expect(calls.find(c => c.url === '/v2/me/tutor/sessions').body).toMatchObject({ level: 'caveman', language: 'english' });
    expect(await screen.findByRole('img', { name: 'Whiteboard: Why the sky is blue' })).toBeTruthy();
    expect(screen.getByText(/You asked: “Why is the sky blue\?”/)).toBeTruthy();
    await act(async () => { await vi.advanceTimersByTimeAsync(20000); });
    expect(await screen.findByText(/Which colour bounces the most\?/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Why are sunsets red?' })).toBeTruthy();
    expect(document.querySelectorAll('.pf-tb-board path').length).toBeGreaterThanOrEqual(20);
    expect(screen.getByText('BOING!')).toBeTruthy();
    expect(JSON.parse(fetchSpy.mock.calls[0][1].body)).toEqual({ text: 'Why is the sky blue?', via: 'typed' });
  });

  it('after an answer, a student can say which picture was wrong; it is sent once with the turn and the doodle', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    routes['post /v2/me/tutor/sessions/s1/wrong-picture'] = { success: true };
    show();
    await userEvent.type(await screen.findByLabelText('Your question'), 'Why is the sky blue?');
    await userEvent.click(screen.getByRole('button', { name: 'Ask' }));
    await act(async () => { await vi.advanceTimersByTimeAsync(20000); });
    await userEvent.click(await screen.findByRole('button', { name: /Wrong picture\?/ }));
    await userEvent.click(screen.getByRole('button', { name: 'sunlight' }));
    expect(await screen.findByText(/learn a better picture/)).toBeTruthy();
    expect(calls.filter(c => c.url === '/v2/me/tutor/sessions/s1/wrong-picture').map(c => c.body)).toEqual([{ turn: 0, item: 'sun' }]);
    expect(screen.getByRole('button', { name: '✓ sunlight' }).disabled).toBe(true);
  });

  it('a question asked while the tutor talks cuts in, and says how much was heard', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    show();
    await userEvent.type(await screen.findByLabelText('Your question'), 'Why is the sky blue?');
    await userEvent.click(screen.getByRole('button', { name: 'Ask' }));
    await screen.findByRole('img', { name: 'Whiteboard: Why the sky is blue' });
    await act(async () => { await vi.advanceTimersByTimeAsync(2500); });        // the first sentence is done, the second is being said
    await userEvent.type(screen.getByLabelText('Your question'), 'What are the tiny bits?');
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(2));
    expect(JSON.parse(fetchSpy.mock.calls[1][1].body)).toEqual({ text: 'What are the tiny bits?', via: 'typed', heard: 2 });
  });

  it('the demo lesson plays with no AI and no session', async () => {
    routes['get /v2/me/tutor/demo'] = { lesson: { title: 'How a plant makes its food', events: [{ kind: 'scene', title: 'How a plant makes its food' }, { kind: 'step', say: 'A plant makes its own food.', draw: [{ type: 'doodle', id: 'plant', at: 'B2', name: 'plant', label: 'PLANT' }] }], check: 'What does a plant need?', followups: [] } };
    show();
    await userEvent.click(await screen.findByRole('button', { name: /Watch a demo lesson/ }));
    expect(await screen.findByRole('img', { name: 'Whiteboard: How a plant makes its food' })).toBeTruthy();
    expect(screen.getByText(/A demo lesson: no AI was used/)).toBeTruthy();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(calls.some(c => c.url === '/v2/me/tutor/sessions')).toBe(false);
  });

  it('a refusal (today’s limit) is said plainly', async () => {
    fetchSpy.mockImplementation(async () => streamed(['{"code":"TUTOR_LIMIT","details":{"tutor":"You have used today’s 15 whiteboard questions. They reset at 5:30 am."}}'], 429));
    show();
    await userEvent.type(await screen.findByLabelText('Your question'), 'Why?');
    await userEvent.click(screen.getByRole('button', { name: 'Ask' }));
    expect((await screen.findByRole('alert')).textContent).toMatch(/reset at 5:30/);
  });

  it('from a video moment: the session is opened with that source and the question is asked once', async () => {
    show('/platform/student/tutor?unit=g1-w1-u1&t=462&q=Why%20did%20the%20sign%20change');
    await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(1));
    expect(calls.find(c => c.url === '/v2/me/tutor/sessions').body.source).toEqual({ kind: 'video', unitId: 'g1-w1-u1', t: 462 });
    expect(JSON.parse(fetchSpy.mock.calls[0][1].body).text).toBe('Why did the sign change');
  });

  it('when the server has it switched off, the page says so', async () => {
    routes = {};
    show();
    expect(await screen.findByText(/isn’t switched on yet/)).toBeTruthy();
  });
});
