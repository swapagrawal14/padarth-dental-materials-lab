// Small inline SVG illustrations for empty, locked and not-found pages. Colours follow the theme tokens.
import { h } from './dom.js';

const P = 'var(--primary)', C = 'var(--coral)', L = 'var(--primary-l)', K = 'var(--line2)', G = 'var(--gold)';
const wrap = (body) => `<svg viewBox="0 0 160 120" role="img" aria-hidden="true" class="illus">${body}</svg>`;

const ART = {
  // Locked lab: flask with a padlock and bubbles
  flask: wrap(`<ellipse cx="80" cy="108" rx="52" ry="7" fill="${K}" opacity=".5"/><path d="M64 14h32M70 14v30L42 92a10 10 0 0 0 9 15h58a10 10 0 0 0 9-15L90 44V14" fill="${L}" stroke="${P}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M50 82h60l10 18a6 6 0 0 1-5 8H45a6 6 0 0 1-5-8z" fill="${P}" opacity=".85"/><circle cx="72" cy="70" r="5" fill="${L}"/><circle cx="90" cy="62" r="3.5" fill="${L}"/><circle cx="84" cy="48" r="3" fill="${C}"><animate attributeName="cy" values="52;30;52" dur="4s" repeatCount="indefinite"/></circle><rect x="104" y="20" width="34" height="28" rx="6" fill="${C}"/><path d="M110 20v-6a11 11 0 0 1 22 0v6" fill="none" stroke="${C}" stroke-width="4"/><circle cx="121" cy="33" r="4" fill="#fff"/>`),
  // Nothing to retry: clean impression tray
  tray: wrap(`<ellipse cx="80" cy="106" rx="54" ry="7" fill="${K}" opacity=".5"/><path d="M28 56c0-26 22-38 52-38s52 12 52 38v8H28z" fill="${L}" stroke="${P}" stroke-width="4" stroke-linejoin="round"/><path d="M40 62h80v14a40 22 0 0 1-80 0z" fill="${P}" opacity=".85"/><path d="M62 38l12 12 22-24" fill="none" stroke="${C}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`),
  // Empty achievements: trophy
  trophy: wrap(`<ellipse cx="80" cy="108" rx="40" ry="6" fill="${K}" opacity=".5"/><path d="M52 18h56v28a28 28 0 0 1-56 0z" fill="${L}" stroke="${P}" stroke-width="4" stroke-linejoin="round"/><path d="M52 26H36v8a18 18 0 0 0 18 18M108 26h16v8a18 18 0 0 1-18 18" fill="none" stroke="${P}" stroke-width="4" stroke-linecap="round"/><path d="M80 74v16M60 100h40l-4-10H64z" fill="${P}" stroke="${P}" stroke-width="4" stroke-linejoin="round"/><path d="M80 28l4 8 9 1-6.5 6 1.8 9L80 48l-8.3 4 1.8-9-6.5-6 9-1z" fill="${G}" stroke="${G}" stroke-width="2" stroke-linejoin="round"/>`),
  // Not found: compass
  compass: wrap(`<ellipse cx="80" cy="108" rx="44" ry="6" fill="${K}" opacity=".5"/><circle cx="80" cy="58" r="42" fill="${L}" stroke="${P}" stroke-width="5"/><circle cx="80" cy="58" r="30" fill="none" stroke="${K}" stroke-width="2" stroke-dasharray="3 5"/><path d="M80 26l12 32-12 32-12-32z" fill="${C}" opacity=".95" transform="rotate(35 80 58)"/><path d="M80 26l-12 32 12 32" fill="${P}" opacity=".9" transform="rotate(35 80 58)"/><circle cx="80" cy="58" r="5" fill="#fff" stroke="${P}" stroke-width="2"/>`),
  // Atlas search with no results: magnifier over a page
  search: wrap(`<ellipse cx="80" cy="108" rx="48" ry="6" fill="${K}" opacity=".5"/><rect x="38" y="14" width="64" height="84" rx="8" fill="${L}" stroke="${P}" stroke-width="4"/><path d="M50 34h40M50 48h28M50 62h34" stroke="${K}" stroke-width="5" stroke-linecap="round"/><circle cx="104" cy="68" r="22" fill="var(--card)" fill-opacity=".85" stroke="${C}" stroke-width="6"/><path d="M120 85l18 18" stroke="${C}" stroke-width="8" stroke-linecap="round"/>`),
};

export const illus = (name, cls = '') => h('div', { class: `illus-box ${cls}`.trim(), html: ART[name] });
