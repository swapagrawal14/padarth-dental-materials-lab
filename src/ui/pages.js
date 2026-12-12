import { h } from './dom.js';
import { SETS } from '../data/sets.js';
import { lazyRoute } from './lazy.js';

const ICONS = {
  labs: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>',
  atlas: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M9 7h6"/>',
  traps: '<path d="M12 3l9 16H3zM12 10v4M12 17v.5"/>',
};
const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;

export function renderComingSoon(el, title, line) {
  el.replaceChildren(h('section', { class: 'coming card' },
    h('div', { class: 'icon', 'aria-hidden': 'true' }, '🧪'),
    h('h1', null, title),
    h('p', null, line),
    h('a', { class: 'btn', href: '#/atlas' }, 'Browse the Atlas')));
}

export function renderNotFound(el) {
  el.replaceChildren(h('section', { class: 'coming card' },
    h('h1', null, 'Page not found'),
    h('p', null, 'That page does not exist. Head back to the start.'),
    h('a', { class: 'btn', href: '#/' }, 'Go home')));
}

export function renderHome(el) {
  const stage = h('div', { class: 'hero-stage' });
  const big = (href, key, title, text, soon) => h('a', { class: 'card big', href },
    h('div', { class: 'ico', html: svg(key) }),
    h('h3', null, title, soon ? h('span', { class: 'badge soon' }, 'Soon') : null),
    h('p', null, text));
  el.replaceChildren(
    h('section', { class: 'hero' },
      h('div', null,
        h('div', { class: 'eyebrow' }, 'Padarth · Dental Materials Lab'),
        h('h1', null, 'Mix it. Cast it. Cure it. Break it. Then learn why.'),
        h('p', { class: 'lead' }, 'Dental materials without the lists of numbers: see the consequence, then remember it.'),
        h('div', { class: 'hero-cta' },
          h('a', { class: 'btn', href: '#/atlas' }, 'Open the Atlas'),
          h('a', { class: 'btn ghost', href: '#/labs' }, 'Labs'))),
      stage),
    h('section', { class: 'big3' },
      big('#/labs', 'labs', 'Labs', 'Mix, cast and cure with the variables in your hands.', true),
      big('#/atlas', 'atlas', 'Atlas', 'Ten Sets of facts, mnemonics and traps from the cheat codes.'),
      big('#/traps', 'traps', 'Traps', 'MDS-style bouncers with instant explanations.')),
    h('section', null,
      h('div', { class: 'sec-head' }, h('h2', null, 'The 10 Sets'), h('span', { class: 'muted small' }, 'Tap a Set to open its Atlas section')),
      h('div', { class: 'sets' }, SETS.map((s) =>
        h('a', { class: 'card set-tile', href: `#/atlas?set=${s.n}`, style: `--c:${s.color}` },
          h('span', { class: 'num' }, `SET ${s.n}`), h('h3', null, s.name), h('p', null, s.blurb))))));
  // Three.js loads after first paint; the static SVG shows until the canvas is ready.
  return lazyRoute(stage, () => import('../three/hero.js').then((m) => m.mountHero(stage)));
}
