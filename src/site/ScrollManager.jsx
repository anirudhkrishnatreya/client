import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { findPage } from '../seo/site';
import { PAY_ENABLED } from '../pay/payApi';

const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Scrolls to the section a link names (/#faq), retrying briefly while the page renders. */
export function scrollToHash(hash, smooth = false) {
  const id = decodeURIComponent(String(hash || '').replace(/^#/, ''));
  if (!id) return () => {};
  let tries = 0; let t = null;
  const go = () => {
    const el = document.getElementById(id);
    if (el) { el.scrollIntoView({ behavior: smooth && !reduced() ? 'smooth' : 'auto' }); return; }
    if (tries++ < 20) t = setTimeout(go, 50);
  };
  go();
  return () => clearTimeout(t);
}

/**
 * On the public pages only: a new page starts at the top, and a link to a section (/#faq) lands on it. The signed-in
 * app keeps its existing scroll behaviour.
 */
export default function ScrollManager() {
  const { pathname, hash } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    const initial = first.current; first.current = false;
    if (!findPage(pathname, { payEnabled: PAY_ENABLED })) return undefined;
    if (hash) return scrollToHash(hash);
    if (!initial) window.scrollTo(0, 0);           // on a fresh load, leave the browser's own scroll restore alone
    return undefined;
  }, [pathname, hash]);
  return null;
}
