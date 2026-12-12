import { showLoading } from './loading.js';

// Runs an async route loader (a dynamic import that returns the usual cleanup function).
// Returns a cleanup right away. If the route changes before the chunk arrives, the late
// result is cleaned up instead of rendering into the wrong page.
export function lazyRoute(el, loader, { loading = false } = {}) {
  let dead = false;
  let cleanup = null;
  const bar = loading ? showLoading(el) : null;
  loader().then((c) => {
    if (bar) bar.done();
    if (dead) { try { c && c(); } catch { /* ignore */ } } else cleanup = c;
  }).catch(() => {
    if (bar) bar.done();
    if (!dead && loading) el.replaceChildren(Object.assign(document.createElement('p'), { className: 'muted lead', textContent: 'Could not load this page. Check your connection and reload.' }));
  });
  return () => { dead = true; if (cleanup) { try { cleanup(); } catch { /* ignore */ } } };
}
