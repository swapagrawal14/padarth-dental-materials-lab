import { h } from './dom.js';
import { SETS } from '../data/sets.js';
import { lazyRoute } from './lazy.js';
import { mountPreview } from './previews.js';
import { illus } from './illus.js';
import { hinglish } from './state.js';
import { TEASERS } from '../data/gamification.js';

export function renderNotFound(el) {
  const t = TEASERS.notFound[hinglish() ? 'hi' : 'en'];
  el.replaceChildren(h('section', { class: 'coming card' },
    illus('compass'),
    h('h1', null, 'Page not found'),
    h('p', null, `${t[0]}. ${t[1]}`),
    h('a', { class: 'btn', href: '#/' }, 'Go home')));
}

export function renderHome(el) {
  const stage = h('div', { class: 'hero-stage' });
  const stops = [];
  const feat = (href, kind, c, title, text, soon) => {
    const cv = h('canvas', { class: 'feat-cv', 'aria-hidden': 'true' });
    queueMicrotask(() => stops.push(mountPreview(cv, kind)));
    return h('a', { class: 'card feat', href, style: `--c:${c}` },
      h('div', { class: 'feat-prev' }, cv),
      h('div', { class: 'feat-body' },
        h('h3', null, title, soon ? h('span', { class: 'badge soon' }, 'Soon') : null),
        h('p', null, text),
        h('span', { class: 'go', 'aria-hidden': 'true' }, 'Open \u2192')));
  };
  el.replaceChildren(
    h('section', { class: 'hero cine' },
      stage,
      h('div', { class: 'hero-copy' },
        h('div', { class: 'eyebrow' }, 'Padarth \u00B7 Dental Materials Lab'),
        h('h1', null, 'Mix it. Cast it. Cure it. Break it. ', h('em', null, 'Then learn why.')),
        h('p', { class: 'lead' }, 'Dental materials without the lists of numbers: see the consequence, then remember it.'),
        h('div', { class: 'hero-cta' },
          h('a', { class: 'btn', href: '#/labs' }, 'Enter the lab'),
          h('a', { class: 'btn ghost', href: '#/atlas' }, 'Open the Atlas')))),
    h('section', { class: 'big3' },
      feat('#/labs', 'labs', '#3f6e78', 'Labs', 'Mix, cast and cure with the variables in your hands.', true),
      feat('#/traps', 'traps', '#c0504d', 'Traps', 'MDS-style bouncers with instant explanations.'),
      feat('#/atlas', 'atlas', '#3b5ba5', 'Atlas', 'Ten Sets of facts, mnemonics and traps from the cheat codes.')),
    h('section', null,
      h('div', { class: 'sec-head' }, h('h2', null, 'The 10 Sets'), h('span', { class: 'muted small' }, 'Tap a Set to open its Atlas section')),
      h('div', { class: 'sets' }, SETS.map((s) =>
        h('a', { class: 'card set-tile', href: `#/atlas?set=${s.n}`, style: `--c:${s.color}` },
          h('img', { class: 'set-ico', src: `media/icons/set${s.n}.png`, alt: '', width: 48, height: 48, loading: 'lazy', decoding: 'async' }),
          h('span', { class: 'num' }, `SET ${s.n}`), h('h3', null, s.name), h('p', null, s.blurb))))));
  // Three.js loads after first paint; the stage shows its gradient until the canvas is ready.
  const stopHero = lazyRoute(stage, () => new Promise((res) => setTimeout(res, 120)).then(() => import('../three/hero.js')).then((m) => m.mountHero(stage)));
  return () => { stopHero(); stops.forEach((f) => f()); };
}
