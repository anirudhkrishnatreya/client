import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { loadYouTube } from './youtube';

// A lesson video played through YouTube's player API, so the page can read where the student paused, pause it, and jump to a
// stretch. Uses the privacy-enhanced youtube-nocookie host, like the plain embed. If the API cannot load or the player does not
// start, it falls back to the plain embed (`ready()` is then false and the student types the time).
const SAFE_EMBED = /^https:\/\/www\.youtube-nocookie\.com\/embed\/[A-Za-z0-9_-]{11}(\?|$)/;

const Player = forwardRef(function Player({ videoId, start = null, end = null, title, embedUrl, onPause }, ref) {
  const wrap = useRef(null);
  const frame = useRef(null);
  const player = useRef(null);
  const [plain, setPlain] = useState(false);
  const pauseRef = useRef(onPause);
  pauseRef.current = onPause;

  useEffect(() => {
    let dead = false;
    // YouTube replaces the element it is given, so it gets one React does not manage
    const mount = document.createElement('div');
    if (wrap.current) wrap.current.appendChild(mount);
    const giveUp = setTimeout(() => { if (!dead && !player.current) setPlain(true); }, 12000);
    loadYouTube().then(YT => {
      if (dead) return;
      const p = new YT.Player(mount, {
        host: 'https://www.youtube-nocookie.com', videoId, width: '100%', height: '100%',
        playerVars: { rel: 0, playsinline: 1, autoplay: 1, modestbranding: 1, origin: window.location.origin, ...(start ? { start } : {}), ...(end ? { end } : {}) },
        events: {
          onReady: () => { if (!dead) { player.current = p; clearTimeout(giveUp); } },
          onStateChange: e => { if (e && e.data === 2 && pauseRef.current) pauseRef.current(); },
          onError: () => { if (!dead && !player.current) setPlain(true); }
        }
      });
    }).catch(() => { if (!dead) setPlain(true); });
    return () => {
      dead = true; clearTimeout(giveUp);
      try { if (player.current) player.current.destroy(); } catch { /* already gone */ }
      player.current = null;
      if (wrap.current) wrap.current.innerHTML = '';
    };
  }, [videoId, start, end]);

  useImperativeHandle(ref, () => ({
    ready: () => Boolean(player.current) && !plain,
    time: () => { try { const t = player.current.getCurrentTime(); return Number.isFinite(t) ? t : null; } catch { return null; } },
    pause: () => { try { player.current.pauseVideo(); } catch { /* not ready */ } },
    seek: (sec, play = true) => { try { player.current.seekTo(Math.max(0, sec), true); if (play) player.current.playVideo(); } catch { /* not ready */ } },
    element: () => frame.current
  }), [plain]);

  return (
    <div className="pf-video-frame" ref={frame}>
      {plain
        ? (SAFE_EMBED.test(embedUrl || '') && <iframe src={embedUrl} title={title} allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />)
        : <div ref={wrap} className="pf-video-api" aria-label={title} />}
    </div>
  );
});

export default Player;
