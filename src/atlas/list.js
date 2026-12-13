import { h } from '../ui/dom.js';
import { SETS } from '../data/sets.js';
import { TOPICS, isUnderReview } from '../data/materials/index.js';
import { illus } from '../ui/illus.js';
import { reviewBadge } from './parts.js';

const setOf = (n) => SETS.find((s) => s.n === n);

export function renderAtlasIndex(el, query) {
  const startSet = Number(query.set) || 0;
  let active = SETS.some((s) => s.n === startSet) ? startSet : 0;
  let text = '';

  const grid = h('div', { class: 'atlas-grid', 'aria-live': 'polite' });
  const chipEls = new Map(); // built once so keyboard focus survives a filter click
  const chips = h('div', { class: 'chips', role: 'group', 'aria-label': 'Filter by Set' });
  const empty = h('div', { class: 'atlas-empty' }, illus('search'), h('p', { class: 'muted' }, 'No topics match. Try another word or clear the filter.'));

  const haystack = (t) => [t.title, t.nickname, t.summary, t.tip.en, t.tip.hi,
    ...t.keyFacts.flatMap((f) => [f.label, f.value]), ...(t.causeFix || []).flatMap((r) => [r.defect, r.cause, r.fix])].join(' ').toLowerCase();

  function draw() {
    const q = text.trim().toLowerCase();
    const list = TOPICS.filter((t) => (!active || t.set === active) && (!q || haystack(t).includes(q)));
    grid.replaceChildren(...list.map(card));
    empty.hidden = list.length > 0;
    chipEls.forEach((b, n) => { b.classList.toggle('on', n === active); b.setAttribute('aria-pressed', String(n === active)); });
  }
  function chip(n, label, color) {
    const b = h('button', { class: 'chip' + (n === active ? ' on' : ''), type: 'button', 'aria-pressed': String(n === active),
      style: color ? `--c:${color}` : null, title: n ? setOf(n).name : 'All Sets', onclick: () => { active = n; draw(); } }, label);
    chipEls.set(n, b);
    return b;
  }
  function card(t) {
    const s = setOf(t.set);
    return h('a', { class: 'card atlas-card', href: `#/atlas/${t.id}`, style: `--c:${s.color}` },
      h('div', { class: 'atlas-thumb' }, h('img', { src: `media/topics/${t.id}.webp`, alt: '', width: 720, height: 402, loading: 'lazy', decoding: 'async' })),
      h('span', { class: 'num' }, `SET ${s.n} · ${s.name}`),
      h('h3', null, t.title),
      h('p', { class: 'nick' }, t.nickname),
      h('p', { class: 'sum' }, t.summary),
      isUnderReview(t) ? reviewBadge() : null);
  }

  const search = h('input', { class: 'search', type: 'search', placeholder: 'Search topics, facts, mnemonics', 'aria-label': 'Search the Atlas',
    oninput: (e) => { text = e.target.value; draw(); } });

  el.replaceChildren(h('section', { class: 'atlas' },
    h('div', { class: 'sec-head' }, h('h1', null, 'Atlas'), h('span', { class: 'muted small' }, `${TOPICS.length} topics across 10 Sets`)),
    search, chips, grid, empty));
  chips.append(chip(0, 'All'), ...SETS.map((s) => chip(s.n, `Set ${s.n}`, s.color)));
  draw();
}
