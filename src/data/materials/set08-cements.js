import { fact, trap } from './util.js';

export default [
  {
    id: 'gic', set: 8, title: 'Glass ionomer cement', nickname: 'The Gloss Watcher',
    summary: 'Mix GIC for 15 to 20 s (maximum 45 s) and stop while it is glossy. Tartaric acid controls viscosity and working time.',
    tip: { en: 'Mix quickly and stop while it shines. Lost gloss means overmixed.', hi: 'GIC 15-20 sec me mix karo (max 45). Chamak gayi to overmix ho gaya.' },
    keyFacts: [fact('Mixing time', '15–20 (max 45)', 's'), fact('Overmixed', 'Gloss is lost'), fact('Tartaric acid', 'Controls viscosity and working time')],
    traps: [], relatedLab: null,
  },
  {
    id: 'amalgam-zpo', set: 8, title: 'Amalgam and zinc phosphate', nickname: 'The Old Guard',
    summary: 'The epsilon phase of amalgam is Cu3Sn. Zinc phosphate has a low initial pH and can irritate the pulp.',
    tip: { en: 'Epsilon is Cu3Sn. Zinc phosphate starts acidic and bites the pulp.', hi: 'Epsilon phase = Cu3Sn. Zinc phosphate ka initial pH kam, pulp irritation.' },
    keyFacts: [fact('Amalgam ε phase', 'Cu3Sn'), fact('Zinc phosphate', 'Low initial pH, pulp irritation')],
    traps: [], relatedLab: null,
  },
  {
    id: 'cement-solubility', set: 8, title: 'Cement solubility', nickname: 'The Solubility Ladder',
    summary: 'From worst to best solubility: silicate, polycarboxylate, GIC, resin. Polycarboxylate fails cohesively.',
    tip: { en: 'Worst to best: silicate, polycarboxylate, GIC, resin.', hi: 'Kharab se best: silicate, polycarboxylate, GIC, resin. Polycarboxylate cohesive fail hota hai.' },
    keyFacts: [fact('Solubility, worst to best', 'Silicate > polycarboxylate > GIC > resin'), fact('Polycarboxylate failure', 'Cohesive')],
    traps: [], relatedLab: null,
  },
];
