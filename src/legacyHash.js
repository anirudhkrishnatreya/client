// The site used to route with the URL hash (imenteo.com/#/login). Links in old emails, payment returns and bookmarks
// still use that form, so it is turned into the real path before the app starts: /#/reset-password/abc → /reset-password/abc.
// Plain in-page anchors (#faq, #top) are left alone: only a hash that starts with "#/" was ever a route.
export function legacyHashTarget(loc) {
  const hash = loc.hash || '';
  if (!hash.startsWith('#/')) return null;
  const route = hash.slice(1);                       // "/reset-password/abc?x=1#y"
  return route || '/';
}

export function redirectLegacyHash(win = window) {
  const to = legacyHashTarget(win.location);
  if (to) win.history.replaceState(win.history.state, '', to);
  return to;
}
