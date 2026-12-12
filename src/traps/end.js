import { h } from '../ui/dom.js';
import { SETS } from '../data/sets.js';

export function renderEnd(el, { results, label, onRetryOne, onRetryAll, onMenu }) {
  const score = results.filter((r) => r.correct).length;
  const wrong = results.filter((r) => !r.correct);
  const per = SETS.map((s) => {
    const rs = results.filter((r) => r.q.set === s.n);
    return { s, n: rs.length, ok: rs.filter((r) => r.correct).length };
  }).filter((x) => x.n);
  el.replaceChildren(h('section', { class: 'trap-end' },
    h('p', { class: 'eyebrow' }, `${label} · PYQ-style`),
    h('h1', { tabindex: '-1', id: 'trap-end-h' }, `Score ${score} / ${results.length}`),
    h('h2', null, 'By Set'),
    h('ul', { class: 'perset' }, per.map(({ s, n, ok }) => h('li', { style: `--c:${s.color}` },
      h('span', { class: 'lbl' }, `Set ${s.n}`),
      h('span', { class: 'track', role: 'img', 'aria-label': `Set ${s.n}: ${ok} of ${n} correct` }, h('i', { style: `width:${(ok / n) * 100}%` })),
      h('span', { class: 'val' }, `${ok}/${n}`)))),
    h('h2', null, 'Wrong answers'),
    wrong.length
      ? h('ul', { class: 'wronglist' }, wrong.map((r) => h('li', { style: `--c:${SETS[r.q.set - 1].color}` },
        h('p', null, h('strong', null, `Set ${r.q.set}. `), r.q.q),
        h('p', { class: 'small muted' }, `Answer: ${r.q.options[r.q.answer]}`),
        h('button', { type: 'button', class: 'btn ghost', onclick: () => onRetryOne(r.q) }, 'Retry'))))
      : h('p', { class: 'muted' }, 'No wrong answers. Clean sweep.'),
    h('div', { class: 'actions' },
      wrong.length ? h('button', { type: 'button', class: 'btn', onclick: () => onRetryAll(wrong.map((r) => r.q)) }, 'Retry all wrong') : null,
      h('button', { type: 'button', class: 'btn ghost', onclick: onMenu }, 'Back to menu'))));
  document.getElementById('trap-end-h').focus({ preventScroll: true });
}
