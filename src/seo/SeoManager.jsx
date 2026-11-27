import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { PAY_ENABLED } from '../pay/payApi';
import { SITE, abs, findPage, graphFor } from './site';

const FLAGS = { payEnabled: PAY_ENABLED };

/** Sets (or creates) one tag in <head>, found by `selector`. A null content removes it. */
function setTag(selector, make, attrs) {
  let el = document.head.querySelector(selector);
  if (attrs === null) { if (el) el.remove(); return; }
  if (!el) { el = make(); document.head.appendChild(el); }
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
}
const meta = (key, content, attr = 'name') => setTag(`meta[${attr}="${key}"]`, () => { const m = document.createElement('meta'); m.setAttribute(attr, key); return m; }, content == null ? null : { content });
const link = (rel, href) => setTag(`link[rel="${rel}"]`, () => { const l = document.createElement('link'); l.setAttribute('rel', rel); return l; }, href == null ? null : { href });

/** Writes a JSON-LD block with a stable id; null removes it. Pages use this for data they load themselves (prices). */
export function writeJsonLd(id, data) {
  let el = document.getElementById(id);
  if (!data) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('script'); el.type = 'application/ld+json'; el.id = id; document.head.appendChild(el); }
  el.textContent = JSON.stringify(data);
}
export function useJsonLd(id, data) {
  const json = data ? JSON.stringify(data) : '';
  useEffect(() => { writeJsonLd(id, json ? JSON.parse(json) : null); return () => writeJsonLd(id, null); }, [id, json]);
}

// The signed-in app's fonts (Fraunces, Plus Jakarta Sans). The public pages bundle their own fonts, so this stylesheet
// is added only when an app page opens: it never delays the first paint of a page people arrive at from search.
const APP_FONTS = 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,600;0,9..144,700;1,9..144,400&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap';
export function ensureAppFonts() {
  if (document.getElementById('app-fonts')) return;
  const pre = document.createElement('link'); pre.rel = 'preconnect'; pre.href = 'https://fonts.gstatic.com'; pre.crossOrigin = ''; document.head.appendChild(pre);
  const l = document.createElement('link'); l.id = 'app-fonts'; l.rel = 'stylesheet'; l.href = APP_FONTS; document.head.appendChild(l);
}

/** Applies the head tags for a path: the public pages get their own title, description, canonical and structured data;
 *  everything else (sign-in, dashboards, private links) is marked noindex so it never shows up in search. */
export function applySeo(pathname) {
  const page = findPage(pathname, FLAGS);
  if (!page) {
    ensureAppFonts();
    document.title = SITE.name;
    meta('robots', 'noindex, nofollow');
    link('canonical', null);
    ['og:url', 'og:title', 'og:description'].forEach(k => meta(k, null, 'property'));
    writeJsonLd('ld-page', null);
    return null;
  }
  const url = abs(page.path);
  document.title = page.title;
  meta('description', page.description);
  meta('robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
  link('canonical', url);
  meta('og:type', page.type === 'article' ? 'article' : 'website', 'property');
  meta('og:url', url, 'property');
  meta('og:title', page.title, 'property');
  meta('og:description', page.description, 'property');
  meta('twitter:title', page.title);
  meta('twitter:description', page.description);
  writeJsonLd('ld-page', graphFor(page, FLAGS));
  return page;
}

export default function SeoManager() {
  const { pathname } = useLocation();
  useEffect(() => { applySeo(pathname); }, [pathname]);
  return null;
}
