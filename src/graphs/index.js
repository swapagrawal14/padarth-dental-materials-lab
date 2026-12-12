// Graphs entry (#/graphs): four interactive canvas graphs.
import { h } from '../ui/dom.js';
import { stressGraph } from './stress.js';
import { viscosityGraph } from './viscosity.js';
import { gypsumGraph } from './gypsum.js';
import { cteGraph } from './cte.js';

export function renderGraphs(el) {
  const gs = [stressGraph(), viscosityGraph(), gypsumGraph(), cteGraph()];
  el.replaceChildren(h('section', { class: 'graphs' },
    h('p', { class: 'eyebrow' }, 'See it, then remember it'),
    h('h1', null, 'Graphs'),
    h('p', { class: 'lead' }, 'Four interactive graphs. All curves are teaching shapes, not measured data.'),
    gs.map((g) => g.el)));
  return () => gs.forEach((g) => g.destroy());
}
