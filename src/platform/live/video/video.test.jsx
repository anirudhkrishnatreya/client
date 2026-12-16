import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRef } from 'react';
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
  return { default: { get: handle('get'), post: handle('post'), put: handle('put'), patch: handle('patch'), delete: handle('delete') } };
});

import AskMoment, { basisLine } from './AskMoment';
import Player from './Player';
import { mmss, parseTime, watchAt, resetYouTube } from './youtube';
import { VideoMoments } from '../mentor/Students';

const ID = 'dQw4w9WgXcQ';
const unit = { id: 'g1-w1-u1', title: 'Watch: linear equations', video: { videoId: ID, title: 'Solving linear equations', channel: 'Teacher', minutes: 12, start: null, end: null, askable: true, embedUrl: `https://www.youtube-nocookie.com/embed/${ID}?rel=0` } };
const fail = (status, code, details) => Object.assign(new Error(code), { response: { status, data: { code, error: code, details } } });
const allowance = { limit: 20, used: 1, left: 19 };
const coachMsg = (i, t, extra = {}) => ({ i, role: 'coach', text: 'At 7:30 she moves the **3** across, so it becomes −3.', kind: 'explain', at: '2026-11-19T10:00:00Z', actions: [], quiz: [], quizResult: null, followups: ['Why does the sign change?'], feedback: null, proposal: null, moment: { videoId: ID, t, basis: 'video', covered: true, clarify: false, image: false, rewatch: { from: 420, to: 465 }, from: 360, to: 510 }, ...extra });
const studentMsg = (i, t, text) => ({ i, role: 'student', text, kind: null, at: '2026-11-19T10:00:00Z', actions: [], quiz: [], quizResult: null, followups: [], feedback: null, proposal: null, moment: { videoId: ID, t, basis: null, covered: null, clarify: false, image: false, rewatch: null, from: null, to: null } });
const chatWith = msgs => ({ id: 'c1', title: 'Video: Solving linear equations', focus: { kind: 'video', id: unit.id, title: 'Solving linear equations' }, flagged: false, sharedAt: null, lastAt: '2026-11-19T10:00:00Z', kinds: ['explain'], messages: msgs });
const fakePlayer = (over = {}) => ({ ready: () => true, time: () => 462.4, pause: vi.fn(), seek: vi.fn(), element: () => null, ...over });
const show = (player, props = {}) => { const ref = createRef(); ref.current = player; render(<MemoryRouter><AskMoment unit={unit} player={ref} {...props} /></MemoryRouter>); return ref; };

beforeEach(() => { calls.length = 0; routes = { [`post /v2/me/videos/${unit.id}/open`]: { success: true, timeline: { status: 'ready', reading: true }, chat: null, allowance: { limit: 20, used: 0, left: 20 } } }; });

describe('asking about a moment', () => {
  it('pauses the video where it is, asks at that second, and shows the answer with what it rests on and a stretch to rewatch', async () => {
    const p = fakePlayer();
    routes[`post /v2/me/videos/${unit.id}/ask`] = body => ({ success: true, chat: chatWith([studentMsg(0, body.t, body.text), coachMsg(1, body.t)]), allowance, timeline: { status: 'ready', reading: true } });
    show(p);
    await waitFor(() => expect(calls.some(c => c.url === `/v2/me/videos/${unit.id}/open`)).toBe(true));
    await userEvent.click(screen.getByRole('button', { name: /Ask about this moment/ }));
    expect(p.pause).toHaveBeenCalled();
    expect(screen.getByText('7:42')).toBeTruthy();
    expect(screen.getByText(/The coach has watched this video/)).toBeTruthy();
    await userEvent.type(screen.getByLabelText('Your question'), 'Why did the sign change here?');
    await userEvent.click(screen.getByRole('button', { name: 'Ask' }));
    await screen.findByText(/From what the video says and shows around 7:42/);
    expect(calls.find(c => c.url.endsWith('/ask')).body).toEqual({ t: 462, text: 'Why did the sign change here?' });
    expect(screen.getByText(/19 questions? left|1 question on this video/)).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: /Watch 7:00–7:45 again/ }));
    expect(p.seek).toHaveBeenCalledWith(420);
    await userEvent.click(screen.getByRole('button', { name: 'Go to 7:42 in the video' }));
    expect(p.seek).toHaveBeenLastCalledWith(462);
    expect(screen.getByRole('link', { name: /1 question on this video/ }).getAttribute('href')).toBe('/platform/student/coach?tab=coach&chat=c1');
  });

  it('the time can be nudged before asking; a follow-up chip asks again at the same moment', async () => {
    routes[`post /v2/me/videos/${unit.id}/ask`] = body => ({ success: true, chat: chatWith([studentMsg(0, body.t, body.text), coachMsg(1, body.t)]), allowance, timeline: { status: 'ready', reading: true } });
    show(fakePlayer());
    await userEvent.click(await screen.findByRole('button', { name: /Ask about this moment/ }));
    await userEvent.click(screen.getByRole('button', { name: '5 seconds earlier' }));
    expect(screen.getByText('7:37')).toBeTruthy();
    await userEvent.type(screen.getByLabelText('Your question'), 'What is this?');
    await userEvent.click(screen.getByRole('button', { name: 'Ask' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Why does the sign change?' }));
    await waitFor(() => expect(calls.filter(c => c.url.endsWith('/ask'))).toHaveLength(2));
    expect(calls.filter(c => c.url.endsWith('/ask'))[1].body).toEqual({ t: 457, text: 'Why does the sign change?' });
  });

  it('without the player API the student types where they paused; a wrong time is caught before anything is sent', async () => {
    routes[`post /v2/me/videos/${unit.id}/ask`] = body => ({ success: true, chat: chatWith([studentMsg(0, body.t, body.text), coachMsg(1, body.t)]), allowance, timeline: { status: 'ready', reading: true } });
    show(fakePlayer({ ready: () => false, time: () => null }));
    await userEvent.click(await screen.findByRole('button', { name: /Ask about this moment/ }));
    const at = screen.getByLabelText(/Where did you pause/);
    await userEvent.clear(at); await userEvent.type(at, '7:99');
    await userEvent.type(screen.getByLabelText('Your question'), 'Why?');
    await userEvent.click(screen.getByRole('button', { name: 'Ask' }));
    expect(screen.getByRole('alert').textContent).toMatch(/like 7:42/);
    expect(calls.some(c => c.url.endsWith('/ask'))).toBe(false);
    await userEvent.clear(at); await userEvent.type(at, '7:42');
    await userEvent.click(screen.getByRole('button', { name: 'Ask' }));
    await waitFor(() => expect(calls.find(c => c.url.endsWith('/ask')).body.t).toBe(462));
  });

  it('a screenshot picked from a file goes with the question; the note says when the coach has not watched the video', async () => {
    routes[`post /v2/me/videos/${unit.id}/open`] = { success: true, timeline: { status: 'queued', reading: false }, chat: null, allowance: { limit: 20, used: 0, left: 20 } };
    routes[`post /v2/me/videos/${unit.id}/ask`] = body => ({ success: true, chat: chatWith([{ ...studentMsg(0, body.t, body.text), moment: { ...studentMsg(0, body.t).moment, image: Boolean(body.image) } }, coachMsg(1, body.t, { moment: { videoId: ID, t: body.t, basis: 'screenshot', covered: true, clarify: false, image: true, rewatch: null, from: null, to: null } })]), allowance, timeline: { status: 'queued', reading: false } });
    // jsdom cannot decode pictures: an Image that "loads" at once, and a canvas that returns a fixed JPEG
    const OrigImage = global.Image;
    global.Image = class { set src(v) { this.naturalWidth = 1920; this.naturalHeight = 1080; setTimeout(() => this.onload && this.onload()); } };
    const proto = HTMLCanvasElement.prototype;
    const spies = [vi.spyOn(proto, 'getContext').mockReturnValue({ drawImage: () => {} }), vi.spyOn(proto, 'toDataURL').mockReturnValue('data:image/jpeg;base64,QUJD')];
    URL.createObjectURL = vi.fn(() => 'blob:x'); URL.revokeObjectURL = vi.fn();
    try {
      const { container } = render(<MemoryRouter><AskMoment unit={unit} player={{ current: fakePlayer() }} /></MemoryRouter>);
      await userEvent.click(await screen.findByRole('button', { name: /Ask about this moment/ }));
      expect(screen.getByText(/hasn’t watched this video/)).toBeTruthy();
      await userEvent.upload(container.querySelector('input[type=file]'), new File(['x'], 'shot.png', { type: 'image/png' }));
      expect(await screen.findByAltText('Your screenshot')).toBeTruthy();
      await userEvent.type(screen.getByLabelText('Your question'), 'What is this graph?');
      await userEvent.click(screen.getByRole('button', { name: 'Ask' }));
      await screen.findByText('From your screenshot.');
      expect(calls.find(c => c.url.endsWith('/ask')).body).toEqual({ t: 462, text: 'What is this graph?', image: 'data:image/jpeg;base64,QUJD' });
      expect(screen.getByText(/with a screenshot/)).toBeTruthy();
    } finally { global.Image = OrigImage; spies.forEach(s => s.mockRestore()); }
  });

  it('a refusal from the server (the daily limit) is shown and the question is kept', async () => {
    routes[`post /v2/me/videos/${unit.id}/ask`] = () => fail(429, 'COACH_LIMIT', { moment: 'You have used today’s 20 coach messages. They reset at 5:30 am.' });
    show(fakePlayer());
    await userEvent.click(await screen.findByRole('button', { name: /Ask about this moment/ }));
    await userEvent.type(screen.getByLabelText('Your question'), 'Why?');
    await userEvent.click(screen.getByRole('button', { name: 'Ask' }));
    expect((await screen.findByRole('alert')).textContent).toMatch(/reset at 5:30/);
    expect(screen.getByLabelText('Your question').value).toBe('Why?');
  });

  it('when the server has it switched off, nothing is shown', async () => {
    routes = {};
    const { container } = render(<MemoryRouter><AskMoment unit={unit} player={{ current: fakePlayer() }} /></MemoryRouter>);
    await waitFor(() => expect(container.querySelector('.pf-moment')).toBeNull());
  });

  it('says plainly what each answer rested on', () => {
    expect(basisLine({ t: 462, basis: 'video', covered: true })).toBe('From what the video says and shows around 7:42.');
    expect(basisLine({ t: 462, basis: 'video+screenshot', covered: true })).toBe('From what the video says and shows around 7:42 and your screenshot.');
    expect(basisLine({ t: 462, basis: 'video', covered: false })).toMatch(/couldn’t find this exact thing/);
    expect(basisLine({ t: 462, basis: 'topic', covered: false })).toMatch(/haven’t been able to watch this part/);
    expect(basisLine({ t: 462, basis: 'video', covered: true, clarify: true })).toBeNull();
  });
});

describe('times and links', () => {
  it('formats and reads times; links only for real video ids', () => {
    expect(mmss(462.9)).toBe('7:42'); expect(mmss(3725)).toBe('1:02:05'); expect(mmss(-4)).toBe('0:00');
    expect(parseTime('7:42')).toBe(462); expect(parseTime('1:02:05')).toBe(3725); expect(parseTime('90')).toBe(90);
    expect(parseTime('7:60')).toBeNull(); expect(parseTime('abc')).toBeNull();
    expect(watchAt(ID, 420)).toBe(`https://www.youtube.com/watch?v=${ID}&t=420s`);
    expect(watchAt('javascript:alert(1)', 4)).toBeNull();
  });
});

describe('the player', () => {
  afterEach(() => { delete window.YT; resetYouTube(); });
  it('uses YouTube\'s player API on the privacy-enhanced host, and reads the time, pauses and seeks through it', async () => {
    const made = [];
    window.YT = { Player: class { constructor(el, opts) { this.opts = opts; made.push(this); setTimeout(() => opts.events.onReady()); } getCurrentTime() { return 99.5; } pauseVideo() { this.paused = true; } seekTo(s) { this.at = s; } playVideo() { this.playing = true; } destroy() { this.gone = true; } } };
    const ref = createRef();
    const onPause = vi.fn();
    const { unmount } = render(<Player ref={ref} videoId={ID} start={30} title="T" embedUrl={unit.video.embedUrl} onPause={onPause} />);
    await waitFor(() => expect(ref.current.ready()).toBe(true));
    expect(made[0].opts).toMatchObject({ host: 'https://www.youtube-nocookie.com', videoId: ID, playerVars: { rel: 0, playsinline: 1, start: 30 } });
    expect(ref.current.time()).toBe(99.5);
    ref.current.seek(42);
    expect(made[0].at).toBe(42);
    act(() => made[0].opts.events.onStateChange({ data: 2 }));
    expect(onPause).toHaveBeenCalled();
    unmount();
    expect(made[0].gone).toBe(true);
  });

  it('falls back to the plain embed when the player API cannot load', async () => {
    const append = vi.spyOn(document.head, 'appendChild').mockImplementation(s => { setTimeout(() => s.onerror && s.onerror()); return s; });
    const ref = createRef();
    const { container } = render(<Player ref={ref} videoId={ID} title="Lesson" embedUrl={unit.video.embedUrl} />);
    await waitFor(() => expect(container.querySelector('iframe')).not.toBeNull());
    expect(container.querySelector('iframe').getAttribute('src')).toBe(unit.video.embedUrl);
    expect(ref.current.ready()).toBe(false);
    append.mockRestore();
  });
});

describe('what the mentor sees', () => {
  it('each video with its questions, and the spots asked about again and again marked as stuck, linking to that second', () => {
    render(<VideoMoments name="Asha" moments={[{ videoId: ID, videoTitle: 'Solving linear equations', topic: 'Watch: linear equations', questions: 3, stuck: [{ from: 455, to: 470, count: 2, label: '7:35–7:50' }], asks: [{ t: 470, at: 'a' }, { t: 455, at: 'b' }, { t: 30, at: 'c' }] }]} />);
    expect(screen.getByText('Where Asha paused to ask about a video (last 14 days)')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Stuck at 7:35–7:50 · asked 2 times' }).getAttribute('href')).toBe(`https://www.youtube.com/watch?v=${ID}&t=455s`);
    expect(screen.getByRole('link', { name: '0:30' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: '7:50' })).toBeNull();
  });
});
