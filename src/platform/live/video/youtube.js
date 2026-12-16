// YouTube's IFrame Player API, loaded once for the whole app. It is what lets the page read the exact second a student paused at,
// pause the video while they ask, and jump back to a stretch the coach points to. If the script cannot load (blocked by a school
// network or an extension), the player falls back to a plain embed and the student types the time instead.
let loading = null;

export function loadYouTube({ timeoutMs = 10000 } = {}) {
  if (typeof window === 'undefined') return Promise.reject(new Error('no window'));
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (loading) return loading;
  loading = new Promise((resolve, reject) => {
    const before = window.onYouTubeIframeAPIReady;
    const fail = why => { clearTimeout(timer); loading = null; reject(new Error(why)); };
    const timer = setTimeout(() => fail('timeout'), timeoutMs);
    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timer);
      if (typeof before === 'function') { try { before(); } catch { /* another player's handler */ } }
      resolve(window.YT);
    };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.async = true;
    s.onerror = () => { s.remove(); fail('blocked'); };
    document.head.appendChild(s);
  });
  return loading;
}

/** For tests: forget a load in progress. */
export const resetYouTube = () => { loading = null; };

/** "7:42", or "1:02:05" past an hour. */
export function mmss(sec) {
  const t = Math.max(0, Math.floor(Number(sec) || 0));
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
}

/** "7:42", "07:42", "1:02:05" or plain seconds → seconds; null when it is not a time. */
export function parseTime(text) {
  const v = String(text || '').trim();
  if (/^\d+$/.test(v)) return Number(v);
  const m = /^(?:(\d+):)?(\d{1,2}):(\d{2})$/.exec(v);
  if (!m || Number(m[3]) > 59 || (m[1] && Number(m[2]) > 59)) return null;
  return (Number(m[1] || 0) * 3600) + Number(m[2]) * 60 + Number(m[3]);
}

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
/** A link to watch on YouTube from a second (ids are checked, so a link is never built from anything else). */
export const watchAt = (videoId, sec) => (VIDEO_ID.test(String(videoId || '')) ? `https://www.youtube.com/watch?v=${videoId}${sec ? `&t=${Math.floor(sec)}s` : ''}` : null);

// ── screenshots ─────────────────────────────────────────
/** A picture shrunk to at most `max` pixels wide (and high) as a JPEG data URL, small enough to send. */
export function shrink(source, w, h, max = 1280, quality = 0.82) {
  const scale = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * scale)); c.height = Math.max(1, Math.round(h * scale));
  c.getContext('2d').drawImage(source, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', quality);
}

/** A picture file (picked or pasted) → a shrunk JPEG data URL. */
export function fileToShot(file) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\//.test(file.type)) { reject(new Error('Pick a picture.')); return; }
    if (file.size > 15 * 1024 * 1024) { reject(new Error('That picture is too big.')); return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { try { resolve(shrink(img, img.naturalWidth, img.naturalHeight)); } catch (e) { reject(e); } finally { URL.revokeObjectURL(url); } };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That picture could not be opened.')); };
    img.src = url;
  });
}

/** Can this browser capture its own tab (desktop Chrome, Edge, Firefox)? Phones cannot; there the student adds a screenshot. */
export const canCapture = () => typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) && !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent || '');

/**
 * One frame of the screen, cropped to `el` (the video) when the student shared this tab. The browser asks them first, every time;
 * the capture stops straight after the one frame. Nothing is recorded.
 */
export async function captureFrame(el) {
  const stream = await navigator.mediaDevices.getDisplayMedia({ video: { displaySurface: 'browser' }, audio: false, preferCurrentTab: true, selfBrowserSurface: 'include' });
  try {
    const track = stream.getVideoTracks()[0];
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.srcObject = stream;
    await v.play();
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));      // past the browser's "sharing" bar redraw
    const vw = v.videoWidth, vh = v.videoHeight;
    const s = (track.getSettings && track.getSettings()) || {};
    const c = document.createElement('canvas');
    // this tab, at the window's own shape: crop to the video; anything else (another tab, a window): keep the whole frame
    const sameShape = Math.abs((vw / vh) - (window.innerWidth / window.innerHeight)) < 0.04;
    if (el && s.displaySurface === 'browser' && sameShape) {
      const r = el.getBoundingClientRect(), k = vw / window.innerWidth;
      const x = Math.max(0, r.left * k), y = Math.max(0, r.top * k), w = Math.min(vw - x, r.width * k), h = Math.min(vh - y, r.height * k);
      if (w > 20 && h > 20) {
        c.width = w; c.height = h; c.getContext('2d').drawImage(v, x, y, w, h, 0, 0, w, h);
        return shrink(c, w, h);
      }
    }
    c.width = vw; c.height = vh; c.getContext('2d').drawImage(v, 0, 0);
    return shrink(c, vw, vh);
  } finally { stream.getTracks().forEach(t => t.stop()); }
}
