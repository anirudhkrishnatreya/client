import { lazy } from 'react';

/**
 * A page loaded on demand that can also be loaded ahead of time. Once preloaded it renders straight away, without
 * suspending, so a prerendered public page is replaced by the live one with no blank frame in between.
 */
export default function lazyPage(factory) {
  let Loaded = null;
  const load = () => factory().then(m => { Loaded = m.default; return m; });
  const Lazy = lazy(load);
  function Page(props) { return Loaded ? <Loaded {...props} /> : <Lazy {...props} />; }
  Page.preload = load;
  return Page;
}
