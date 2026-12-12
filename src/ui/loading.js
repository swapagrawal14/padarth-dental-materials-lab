import { h } from './dom.js';

// Loading bar for lab routes. showLoading(el) puts it inside el and returns
// { set(fraction 0..1), done() }. set() is for real asset progress; without it the bar creeps.
export function showLoading(el, label = 'Setting up the lab') {
  const fill = h('span', { class: 'ld-fill' });
  const wrap = h('div', { class: 'loading', role: 'progressbar', 'aria-label': label, 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0' },
    h('p', { class: 'ld-text' }, label), h('span', { class: 'ld-track' }, fill));
  el.replaceChildren(wrap);
  let v = 0, gone = false;
  const paint = () => { fill.style.transform = `scaleX(${v})`; wrap.setAttribute('aria-valuenow', String(Math.round(v * 100))); };
  const timer = setInterval(() => { if (v < 0.85) { v += (0.85 - v) * 0.08; paint(); } }, 120);
  paint();
  return {
    set(f) { if (!gone) { v = Math.max(v, Math.min(1, f)); paint(); } },
    done() { if (gone) return; gone = true; clearInterval(timer); v = 1; paint(); if (wrap.parentNode === el) wrap.remove(); },
  };
}
