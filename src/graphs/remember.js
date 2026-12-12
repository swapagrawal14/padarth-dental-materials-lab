// "What to remember" box: two lines plus a tip that switches to Hinglish when the toggle is on.
import { h } from '../ui/dom.js';
import { hinglish } from '../ui/state.js';

export function rememberBox(r) {
  const tag = h('span', { class: 'tip-tag' });
  const tip = h('span');
  const sync = () => { tag.textContent = hinglish() ? 'Hinglish tip: ' : 'Tip: '; tip.textContent = hinglish() ? r.tip.hi : r.tip.en; };
  sync();
  document.addEventListener('hinglish', sync);
  const el = h('div', { class: 'remember' },
    h('strong', null, 'What to remember'),
    h('p', null, r.lines[0]),
    h('p', null, r.lines[1]),
    h('p', { class: 'tip' }, tag, tip));
  el.destroy = () => document.removeEventListener('hinglish', sync);
  return el;
}
