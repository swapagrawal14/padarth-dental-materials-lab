import { h } from '../ui/dom.js';
import { getStars, totalStars } from './gypsum/progress.js';
import { LEVELS } from '../data/labs/gypsum.js';
import { hinglish } from '../ui/state.js';
import { TEASERS } from '../data/gamification.js';
import { ring } from '../ui/ring.js';
import { stars } from './gypsum/result.js';

// #/labs: the lab cards. Only Gypsum is open so far.
export function renderLabs(el) {
  const draw = () => drawLabs(el);
  draw();
  document.addEventListener('hinglish', draw);
  return () => document.removeEventListener('hinglish', draw);
}

function drawLabs(el) {
  const best = getStars();
  const total = totalStars();
  const max = LEVELS.length * 3;
  const soon = () => {
    const [t, d] = TEASERS.soonLab[hinglish() ? 'hi' : 'en'];
    return h('div', { class: 'card lab-card soon', 'aria-disabled': 'true', style: '--c:var(--set4)' },
      h('div', { class: 'lab-cover' }, h('img', { src: 'media/covers/lab-casting.webp', alt: 'Lost-wax casting steps: wax pattern, invested ring, hot ring, molten gold pour, finished gold crown', width: 1000, height: 558, loading: 'lazy', decoding: 'async' })),
      h('span', { class: 'badge' }, 'Coming soon · Set 4'), h('h3', null, 'Lab 2 · Dhalaai (Casting)'), h('p', { class: 'muted small' }, `${t}. ${d}`));
  };
  el.replaceChildren(h('section', { class: 'labs' },
    h('p', { class: 'eyebrow' }, 'Labs'),
    h('h1', null, 'Do it, change it, see why'),
    h('p', { class: 'muted lead' }, 'Do the procedure, change a variable, see the result, then learn why.'),
    h('div', { class: 'lab-cards' },
      h('a', { class: 'card lab-card open', href: `#/lab/gypsum/${firstOpen(best)}`, style: '--c:var(--set7)' },
        h('div', { class: 'lab-cover' }, h('img', { src: 'media/covers/lab-gypsum.webp', alt: 'Teal rubber bowl of gypsum paste beside a yellow stone model', width: 1000, height: 560, loading: 'lazy', decoding: 'async' })),
        h('span', { class: 'badge' }, 'Set 7 · Gypsum'),
        h('h3', null, 'Lab 1 \u00B7 Mishran'),
        h('p', { class: 'muted small' }, 'Mix plaster, stone and die stone. Change W/P, water temperature and additives, then see strength, expansion and setting time.'),
        h('div', { class: 'lab-lvls' }, LEVELS.map((l) => h('span', { class: 'lvl' }, h('span', { class: 'n' }, String(l.id)), stars(best[l.id] || 0)))),
        h('div', { class: 'total-row' }, ring(total / max, { size: 44, stroke: 5 }), h('p', { class: 'small total' }, `${total} of ${max} stars`)),
        h('span', { class: 'btn' }, total ? 'Continue' : 'Start the lab')),
      soon())));
}

const firstOpen = (best) => { for (let i = 1; i <= LEVELS.length; i++) if (!best[i]) return i; return 1; };
