// Top bar extras: level badge with XP ring, streak, theme toggle. Also shows toasts, confetti and a chime for level ups and achievements.
import { h } from './dom.js';
import { hinglish } from './state.js';
import { snapshot } from './gamify.js';
import { LEVELS, ACHIEVEMENTS, UI } from '../data/gamification.js';
import { ring } from './ring.js';
import { isDark, setTheme } from './theme.js';
import { toast } from './toast.js';
import { confetti } from './confetti.js';
import { play, haptic } from './sound.js';

const ns = 'http://www.w3.org/2000/svg';
export const icon = (d, cls = '') => {
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true'); if (cls) svg.setAttribute('class', cls);
  const p = document.createElementNS(ns, 'path'); p.setAttribute('d', d); svg.append(p);
  return svg;
};
export const FLAME = 'M12 2c1.5 5 7 6 7 12a7 7 0 0 1-14 0c0-3 2-5 3-6 0 3 1 4 2 4 0-4-1-6 2-10z';
const MOON = 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z';
const SUN = 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4';

const L = (o) => (hinglish() ? o.hi : o.en);

export function initTopbar(sw, snd) {
  const badge = h('a', { class: 'lvl-badge', href: '#/me' });
  const streak = h('a', { class: 'streak-chip', href: '#/me' });
  const theme = h('button', { type: 'button', class: 'snd theme', id: 'themeToggle' });
  const drawTheme = () => {
    const dark = isDark();
    theme.replaceChildren(icon(dark ? SUN : MOON));
    theme.setAttribute('aria-label', dark ? 'Dark theme on. Switch to light' : 'Light theme on. Switch to dark');
    theme.title = dark ? 'Switch to light theme' : 'Switch to dark theme';
  };
  theme.addEventListener('click', () => setTheme(isDark() ? 'light' : 'dark'));
  document.addEventListener('padarth-theme', drawTheme);

  const drawStats = () => {
    const s = snapshot();
    badge.replaceChildren(
      h('span', { class: 'lvl-ring' }, ring(s.frac, { size: 38, stroke: 4, text: String(s.level) })),
      h('span', { class: 'lvl-name' }, L(s.name)));
    badge.setAttribute('aria-label', `Level ${s.level}, ${s.name.en}, ${s.xp} XP. Open your progress`);
    streak.replaceChildren(icon(FLAME), h('b', null, String(s.streak)));
    streak.setAttribute('aria-label', `${s.streak} ${UI.streak.en}. Open your progress`);
    streak.classList.toggle('cold', s.streak === 0);
  };
  drawStats(); drawTheme();
  document.addEventListener('hinglish', drawStats);

  document.addEventListener('padarth-gamify', (e) => {
    drawStats();
    const { got = [], leveled = -1 } = e.detail;
    got.forEach((id, i) => {
      const a = ACHIEVEMENTS.find((x) => x.id === id);
      if (a) setTimeout(() => toast(L(UI.unlocked), L({ en: a.en[0], hi: a.hi[0] }), 'ach'), 400 + i * 700);
    });
    if (leveled >= 0) {
      toast(L(UI.levelUp), `${leveled + 1}. ${L(LEVELS[leveled])}`, 'lvl');
      confetti({ count: 120 });
      play('chime', { volume: 0.7 }); haptic([30, 50, 30]);
    }
  });
  sw.before(badge, streak);
  snd.after(theme);
}
