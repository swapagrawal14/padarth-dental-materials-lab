import { initShell, setActiveNav } from './ui/shell.js';
import { renderHome, renderComingSoon, renderNotFound } from './ui/pages.js';
import { renderAtlas } from './atlas/index.js';

const main = document.getElementById('main');
let cleanup = null;

function parse() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, qs = ''] = raw.split('?');
  return { parts: path.split('/').filter(Boolean).map(decodeURIComponent), query: Object.fromEntries(new URLSearchParams(qs)) };
}

const SOON = {
  labs: ['Labs', 'Gypsum, casting and more are coming. You will mix, cast and cure, then see why.'],
  traps: ['Traps', 'MDS-style bouncers with instant explanations are coming soon.'],
  graphs: ['Graphs', 'Interactive stress-strain and gypsum graphs are coming soon.'],
};

function route() {
  if (cleanup) { try { cleanup(); } catch { /* ignore */ } cleanup = null; }
  const { parts, query } = parse();
  const [section, id] = parts;
  setActiveNav(section);
  window.scrollTo(0, 0);
  if (!section && !id) cleanup = renderHome(main);
  else if (section === 'atlas' && parts.length <= 2) cleanup = renderAtlas(main, { id, query });
  else if (SOON[section] && parts.length === 1) renderComingSoon(main, ...SOON[section]);
  else renderNotFound(main);
  document.title = `${section ? section[0].toUpperCase() + section.slice(1) + ' · ' : ''}Padarth — Dental Materials Lab`;
}

initShell();
window.addEventListener('hashchange', route);
route();
