import { h } from '../ui/dom.js';
import { SETS } from '../data/sets.js';
import { topicById } from '../data/materials/index.js';
import { hinglish } from '../ui/state.js';
import { renderNotFound } from '../ui/pages.js';
import { reviewBadge } from './parts.js';

// Inline SVG arrow: the bundled font subset has no arrow glyph.
const ARROW = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16M14 6l6 6-6 6"/></svg>';

function factsTable(t) {
  return h('div', { class: 'table-wrap' }, h('table', { class: 'facts' },
    h('thead', null, h('tr', null, ['Fact', 'Value', 'Source'].map((x) => h('th', { scope: 'col' }, x)))),
    h('tbody', null, t.keyFacts.map((f) => h('tr', null,
      h('th', { scope: 'row' }, f.label, f.underReview ? reviewBadge() : null),
      h('td', null, f.unit ? `${f.value} ${f.unit}` : f.value),
      h('td', { class: 'src' }, f.source, f.reviewed ? null : h('span', { class: 'unrev' }, ' · unreviewed')))))));
}

function causeFixTable(rows) {
  return h('div', { class: 'table-wrap' }, h('table', { class: 'facts causefix' },
    h('thead', null, h('tr', null, ['Defect', 'Cause', '', 'Fix'].map((x) => h('th', { scope: 'col' }, x)))),
    h('tbody', null, rows.map((r) => h('tr', null,
      h('th', { scope: 'row' }, r.defect, r.underReview ? reviewBadge() : null),
      h('td', null, r.cause),
      h('td', { class: 'arrow', 'aria-hidden': 'true', html: ARROW }),
      h('td', { class: 'fixcell' }, r.fix))))));
}

const trapBox = (x) => h('div', { class: 'notebox' },
  h('strong', { class: 'tag' }, 'TRAP / BOUNCER'),
  h('p', { class: 'q' }, x.text, x.underReview ? reviewBadge() : null),
  h('p', { class: 'why' }, x.why));

export function renderAtlasDetail(el, id) {
  const t = topicById(id);
  if (!t) return renderNotFound(el);
  const s = SETS.find((x) => x.n === t.set);
  const hi = hinglish();
  el.replaceChildren(h('article', { class: 'atlas-detail', style: `--c:${s.color}` },
    h('a', { class: 'back', href: `#/atlas?set=${s.n}` }, 'Back to Atlas · Set ' + s.n),
    h('header', { class: 'detail-head pic' },
      h('img', { class: 'detail-cover', src: `media/topics/${t.id}.webp`, alt: '', width: 720, height: 402, decoding: 'async' }),
      h('span', { class: 'num' }, `SET ${s.n} · ${s.name}`),
      h('h1', null, t.title),
      h('p', { class: 'nick' }, t.nickname)),
    h('p', { class: 'summary' }, t.summary),
    h('div', { class: 'mnemonic' },
      h('strong', { class: 'tag' }, hi ? 'Mnemonic · Hinglish' : 'Mnemonic'),
      h('p', null, hi ? t.tip.hi : t.tip.en),
      h('p', { class: 'small muted' }, hi ? 'Switch off "Hinglish tips" for English.' : 'Switch on "Hinglish tips" for the Hinglish version.')),
    h('h2', null, 'Key facts'), factsTable(t),
    t.causeFix ? [h('h2', null, 'Cause ', h('span', { class: 'arrow', 'aria-label': 'to', html: ARROW }), ' fix'), causeFixTable(t.causeFix)] : null,
    t.traps.length ? [h('h2', null, 'Traps'), ...t.traps.map(trapBox)] : null,
    t.relatedLab ? h('a', { class: 'btn', href: t.relatedLab === 'gypsum' ? '#/lab/gypsum/1' : '#/labs' }, 'Try it in the lab') : null,
    h('a', { class: 'btn test-yourself', href: `#/traps?mode=set&set=${t.set}` }, `Test yourself · Set ${t.set}`)));
  document.title = `${t.title} · Padarth — Dental Materials Lab`;
}
