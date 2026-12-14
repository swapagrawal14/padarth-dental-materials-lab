import { h } from './dom.js';
import { SETS } from '../data/sets.js';
import { mountPreview } from './previews.js';
import { illus } from './illus.js';
import { hinglish } from './state.js';
import { TEASERS } from '../data/gamification.js';
import { TOPICS } from '../data/materials/index.js';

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
  stage.append(h('img', { class: 'hero-img', src: 'media/covers/hero.webp', srcset: 'media/covers/hero-sm.webp 800w, media/covers/hero.webp 1376w', sizes: '(max-width: 760px) 100vw, 1200px', alt: 'Dental materials floating in a soft blue studio: stone model, mixing bowl, gold crown, denture, porcelain crown, Co-Cr framework, impression', width: 1376, height: 768, fetchpriority: 'high', decoding: 'async' }));
  el.replaceChildren(
    h('section', { class: 'hero cine pic' },
      stage,
      h('div', { class: 'hero-copy' },
        h('div', { class: 'eyebrow' }, 'Padarth \u00B7 Dental Materials Lab'),
        h('h1', null, 'Mix it. Cast it. Cure it. Break it. ', h('em', null, 'Then learn why.')),
        h('p', { class: 'lead' }, 'Dental materials without the lists of numbers: see the consequence, then remember it.'),
        h('div', { class: 'hero-cta' },
          h('a', { class: 'btn', href: '#/labs' }, 'Enter the lab'),
          h('a', { class: 'btn ghost', href: '#/atlas' }, 'Open the Atlas')))),
    h('a', { class: 'dz-banner', href: '#/disaster' },
      h('img', { src: 'media/topics/casting-defects.webp', alt: '', width: 720, height: 402, loading: 'lazy', decoding: 'async' }),
      h('div', null, h('span', { class: 'eyebrow' }, 'New \u00B7 Detective game'), h('h2', null, 'Lab Disaster'), h('p', null, 'A crown came back wrong. Open the clues, catch the culprit, name the fix.')),
      h('span', { class: 'btn' }, 'Play')),
    h('a', { class: 'dz-banner bz-banner', href: '#/blitz' },
      h('div', { class: 'bz-badge', 'aria-hidden': 'true' }, '60s'),
      h('div', null, h('span', { class: 'eyebrow' }, 'New \u00B7 Speed game'), h('h2', null, 'Swipe Blitz'), h('p', null, 'True or false? Swipe fast, build a combo, beat your best.')),
      h('span', { class: 'btn' }, 'Go')),
    h('a', { class: 'dz-banner bs-banner', href: '#/boss' },
      h('div', { class: 'bs-banner-art', 'aria-hidden': 'true' },
        h('div', { class: 'bs-boss', style: '--c:#3f6e78' }, h('img', { src: 'media/covers/set7.webp', alt: '', width: 640, height: 640, loading: 'lazy', decoding: 'async' }), h('span', { class: 'bs-eyes' }, h('i'), h('i')))),
      h('div', null, h('span', { class: 'eyebrow' }, 'New \u00B7 Boss battles'), h('h2', null, 'Set Boss Battles'), h('p', null, 'Ten Sets, ten bosses. Answer right to hit hard, use power-ups, keep your hearts.')),
      h('span', { class: 'btn' }, 'Fight')),
    revision(),
    marquee(),
    h('section', { class: 'big3' },
      feat('#/labs', 'labs', '#3f6e78', 'Labs', 'Mix, cast and cure with the variables in your hands.'),
      feat('#/traps', 'traps', '#c0504d', 'Traps', 'MDS-style bouncers with instant explanations.'),
      feat('#/atlas', 'atlas', '#3b5ba5', 'Atlas', 'Ten Sets of facts, mnemonics and traps from the cheat codes.')),
    h('section', null,
      h('div', { class: 'sec-head' }, h('h2', null, 'The 10 Sets'), h('span', { class: 'muted small' }, 'Tap a Set to open its Atlas section')),
      h('div', { class: 'sets' }, SETS.map((s) =>
        h('a', { class: 'card set-tile', href: `#/atlas?set=${s.n}`, style: `--c:${s.color}` },
          h('div', { class: 'set-cover' }, h('img', { src: `media/covers/set${s.n}.webp`, alt: '', width: 640, height: 640, loading: 'lazy', decoding: 'async' })),
          h('div', { class: 'set-body' }, h('span', { class: 'num' }, `SET ${s.n}`), h('h3', null, s.name), h('p', null, s.blurb)))))));
  return () => { stops.forEach((f) => f()); };
}

// "Aaj ka Revision": one Atlas topic a day, same for everyone on a given date.
function revision() {
  const d = new Date(); const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  const t = TOPICS[day % TOPICS.length]; const s = SETS.find((x) => x.n === t.set); const hi = hinglish();
  return h('section', { class: 'revision card', style: `--c:${s.color}` },
    h('div', { class: 'rev-img' }, h('img', { src: `media/topics/${t.id}.webp`, alt: '', width: 720, height: 402, loading: 'lazy', decoding: 'async' })),
    h('div', { class: 'rev-body' },
      h('p', { class: 'eyebrow' }, hi ? 'Aaj ka Revision' : "Today's revision"),
      h('h2', null, t.title),
      h('p', { class: 'nick' }, t.nickname),
      h('p', { class: 'rev-tip' }, hi ? t.tip.hi : t.tip.en),
      h('div', { class: 'hero-cta' },
        h('a', { class: 'btn', href: `#/atlas/${t.id}` }, hi ? 'Padho' : 'Read it'),
        h('a', { class: 'btn ghost', href: `#/traps?mode=set&set=${t.set}` }, hi ? 'Test lo' : 'Test yourself'))));
}

// Endless strip of topic images; tap one to open it. Paused for reduced motion.
function marquee() {
  const item = (t) => h('a', { class: 'mq-item', href: `#/atlas/${t.id}`, title: t.title },
    h('img', { src: `media/topics/${t.id}.webp`, alt: '', width: 240, height: 134, loading: 'lazy', decoding: 'async' }), h('span', null, t.title));
  const row = TOPICS.map(item);
  return h('section', { class: 'marquee', 'aria-label': 'All Atlas topics' },
    h('div', { class: 'mq-track' }, row, TOPICS.map((t) => { const a = item(t); a.setAttribute('aria-hidden', 'true'); a.tabIndex = -1; return a; })));
}
