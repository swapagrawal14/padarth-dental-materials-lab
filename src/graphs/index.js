// Graphs entry (#/graphs): four interactive canvas graphs.
import { h } from '../ui/dom.js';
import { stressGraph } from './stress.js';
import { viscosityGraph } from './viscosity.js';
import { gypsumGraph } from './gypsum.js';
import { cteGraph } from './cte.js';

export function renderGraphs(el) {
  const gs = [stressGraph(), viscosityGraph(), gypsumGraph(), cteGraph()];
  const meta = [['g-stress', 'Stress-strain', 'resilience-toughness'], ['g-visc', 'Viscosity', 'pseudoplastic'], ['g-gypsum', 'Ulta Rule', 'gypsum-products'], ['g-cte', 'CTE', 'waxes']];
  gs.forEach((g, i) => {
    if (!g.el.id) g.el.id = meta[i][0];
    g.el.classList.add('has-cover');
    g.el.prepend(h('div', { class: 'graph-cover', 'aria-hidden': 'true' }, h('img', { src: `media/topics/${meta[i][2]}.webp`, alt: '', width: 720, height: 402, loading: 'lazy', decoding: 'async' }), h('span', { class: 'gnum' }, String(i + 1).padStart(2, '0'))));
  });
  const jump = (id) => (e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  el.replaceChildren(h('section', { class: 'graphs' },
    h('header', { class: 'graphs-hero' },
      h('div', null,
        h('p', { class: 'eyebrow' }, 'See it, then remember it'),
        h('h1', null, 'Graphs that move'),
        h('p', { class: 'lead' }, 'Tap, drag and slide. Every curve draws itself, so the shape sticks. Teaching shapes, not measured data.')),
      h('img', { src: 'media/topics/resilience-toughness.webp', alt: '', width: 720, height: 402, decoding: 'async' })),
    h('nav', { class: 'graph-jump chips', 'aria-label': 'Jump to a graph' }, gs.map((g, i) => h('a', { class: 'chip', href: `#/graphs`, onclick: jump(g.el.id) }, `${i + 1}. ${meta[i][1]}`))),
    gs.map((g) => g.el)));
  return () => gs.forEach((g) => g.destroy());
}
