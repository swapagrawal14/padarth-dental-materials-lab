// #/me: level, XP, streak, achievements and the theme choice.
import { h } from './dom.js';
import { hinglish } from './state.js';
import { snapshot, resetGamify } from './gamify.js';
import { ACHIEVEMENTS, UI } from '../data/gamification.js';
import { ring, countUp } from './ring.js';
import { illus } from './illus.js';
import { themeMode, setTheme } from './theme.js';
import { icon, FLAME } from './topbar.js';

export function renderMe(el) {
  const draw = () => {
    const s = snapshot();
    const L = (o) => (hinglish() ? o.hi : o.en);
    const xpEl = h('b', null, '0');
    const earned = ACHIEVEMENTS.filter((a) => s.ach[a.id]);
    const left = s.next ? `${s.next.xp - s.xp} ${L(UI.toNext)}` : L(UI.maxLevel);
    const seg = ['auto', 'light', 'dark'].map((m) => h('button', { type: 'button', 'aria-pressed': String(themeMode() === m), onclick: () => { setTheme(m); draw(); } }, m[0].toUpperCase() + m.slice(1)));
    el.replaceChildren(h('section', { class: 'me' },
      h('div', { class: 'card me-hero' },
        ring(s.frac, { size: 120, stroke: 9, text: String(s.level) }),
        h('div', null,
          h('p', { class: 'eyebrow' }, L(UI.title)),
          h('h1', null, L(s.name)),
          h('p', { class: 'me-stats' },
            h('span', null, xpEl, ` ${UI.xp.en}`),
            h('span', { class: 'me-flame' }, icon(FLAME, 'mini-flame'), h('b', null, String(s.streak)), ` ${L(UI.streak)}`),
            h('span', null, left)))),
      h('div', null,
        h('div', { class: 'sec-head' }, h('h2', null, 'Achievements'), h('span', { class: 'muted small' }, `${earned.length} of ${ACHIEVEMENTS.length}`)),
        earned.length ? null : h('div', { class: 'card empty-card' }, illus('trophy'), h('p', { class: 'muted' }, L(UI.empty))),
        h('div', { class: 'ach-grid' }, ACHIEVEMENTS.map((a) => {
          const on = !!s.ach[a.id], t = hinglish() ? a.hi : a.en;
          return h('div', { class: `card ach${on ? '' : ' locked'}` },
            h('div', { class: 'ai' }, icon(a.icon)),
            h('div', null, h('h3', null, t[0]), h('p', null, t[1]), on ? null : h('span', { class: 'sr' }, ` (${UI.locked.en})`)));
        }))),
      h('div', { class: 'card theme-card' }, h('h2', null, 'Theme'), h('p', { class: 'muted small' }, 'Auto follows your device.'), h('div', { class: 'theme-seg', role: 'group', 'aria-label': 'Theme' }, seg)),
      h('p', { class: 'small muted' }, 'Saved on this device only. ', h('button', { type: 'button', class: 'linklike', onclick: () => { if (confirm('Reset XP, streak and achievements on this device?')) { resetGamify(); draw(); } } }, 'Reset progress'))));
    countUp(xpEl, s.xp);
  };
  draw();
  document.addEventListener('hinglish', draw);
  return () => document.removeEventListener('hinglish', draw);
}
