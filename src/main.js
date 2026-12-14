import { initShell, setActiveNav } from './ui/shell.js';
import { renderHome, renderNotFound } from './ui/pages.js';
import { renderAtlas } from './atlas/index.js';
import { renderTraps } from './traps/index.js';
import { renderGraphs } from './graphs/index.js';
import { renderCards } from './cards/index.js';
import { renderDisaster } from './disaster/index.js';
import { renderBlitz } from './blitz/index.js';
import { renderBoss } from './boss/index.js';
import { lazyRoute } from './ui/lazy.js';
import { renderMe } from './ui/me.js';
import { initTheme } from './ui/theme.js';

const main = document.getElementById('main');
let cleanup = null;

// A malformed escape such as %E0%A4%A falls through to not-found instead of throwing.
const safeDecode = (s) => { try { return decodeURIComponent(s); } catch { return '\0'; } };

function parse() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, qs = ''] = raw.split('?');
  return { parts: path.split('/').filter(Boolean).map(safeDecode), query: Object.fromEntries(new URLSearchParams(qs)) };
}

function route() {
  if (cleanup) { try { cleanup(); } catch { /* ignore */ } cleanup = null; }
  const { parts, query } = parse();
  const [section, id] = parts;
  // Default title first; the Atlas detail page overrides it with the topic title.
  document.title = `${section ? section[0].toUpperCase() + section.slice(1) + ' · ' : ''}Padarth — Dental Materials Lab`;
  setActiveNav(section);
  window.scrollTo(0, 0);
  // Page transition: fade and slide in (CSS ignores it under prefers-reduced-motion).
  main.classList.remove('enter'); void main.offsetWidth; main.classList.add('enter');
  if (!section && !id) cleanup = renderHome(main);
  else if (section === 'atlas' && parts.length <= 2) cleanup = renderAtlas(main, { id, query });
  else if (section === 'traps' && parts.length === 1) cleanup = renderTraps(main, { query });
  else if (section === 'graphs' && parts.length === 1) cleanup = renderGraphs(main);
  else if (section === 'blitz' && parts.length === 1) cleanup = renderBlitz(main);
  else if (section === 'boss' && parts.length === 1) cleanup = renderBoss(main);
  else if (section === 'disaster' && parts.length === 1) cleanup = renderDisaster(main);
  else if (section === 'cards' && parts.length === 1) cleanup = renderCards(main);
  else if (section === 'me' && parts.length === 1) cleanup = renderMe(main);
  else if (section === 'labs' && parts.length === 1) cleanup = lazyRoute(main, () => import('./labs/index.js').then((m) => m.renderLabs(main)));
  else if (section === 'lab' && id === 'gypsum' && parts.length <= 3) cleanup = lazyRoute(main, () => import('./labs/gypsum/index.js').then((m) => m.renderLab(main, { level: parts[2], query })), { loading: true });
  else renderNotFound(main);
  revealSoon(main);
}

initTheme();
initShell();
window.addEventListener('hashchange', route);

// Scroll reveal: cards and sections fade up as they enter the viewport.
const RV = { io: null };
function revealSoon(root) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  if (RV.io) RV.io.disconnect();
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  RV.io = io;
  const scan = () => { if (RV.io !== io) return; root.querySelectorAll('.card:not(.rv), .graph:not(.rv), .set-btn:not(.rv)').forEach((n, i) => {
    const r = n.getBoundingClientRect(); if (r.top < innerHeight) return; n.classList.add('rv'); n.style.setProperty('--rv-d', `${(i % 3) * 60}ms`); io.observe(n);
  }); };
  requestAnimationFrame(scan); setTimeout(scan, 600);
}
route();
