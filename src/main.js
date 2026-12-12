import { initShell, setActiveNav } from './ui/shell.js';
import { renderHome, renderNotFound } from './ui/pages.js';
import { renderAtlas } from './atlas/index.js';
import { renderTraps } from './traps/index.js';
import { renderGraphs } from './graphs/index.js';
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
  else if (section === 'me' && parts.length === 1) cleanup = renderMe(main);
  else if (section === 'labs' && parts.length === 1) cleanup = lazyRoute(main, () => import('./labs/index.js').then((m) => m.renderLabs(main)));
  else if (section === 'lab' && id === 'gypsum' && parts.length <= 3) cleanup = lazyRoute(main, () => import('./labs/gypsum/index.js').then((m) => m.renderLab(main, { level: parts[2], query })), { loading: true });
  else renderNotFound(main);
}

initTheme();
initShell();
window.addEventListener('hashchange', route);
route();
