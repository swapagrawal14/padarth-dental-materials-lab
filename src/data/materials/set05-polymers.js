import { fact, trap } from './util.js';

const INF = 'Master Cheat Codes; cause/fix wording partly inferred, see REVIEW.md';

export default [
  {
    id: 'acrylic', set: 5, title: 'Acrylic resin basics', nickname: 'The Chain Reaction',
    summary: 'Hydroquinone stops the monomer from polymerizing in the bottle. Heat cure leaves less residual monomer than cold cure. Polymerization runs initiation, propagation, chain transfer, termination.',
    tip: { en: 'Heat cure is cleaner than cold cure. Remember the chain: start, grow, transfer, stop. Cure on the bench before boiling.', hi: 'Heat cure me residual monomer kam, cold cure me zyada. Chain: initiation, propagation, chain transfer, termination. Pehle bench curing, phir boiling.' },
    keyFacts: [
      fact('Inhibitor', 'Hydroquinone'),
      fact('Residual monomer', 'Heat cure less than cold cure'),
      fact('TEGDMA', 'Diluent for Bis-GMA'),
      fact('Copolymer', 'Made from 2 monomers'),
      fact('Polymer : liquid (heat cure)', '3:1 (notes say by volume)', '', undefined, true),
      fact('P:L 1:1', 'Maximum polymerization shrinkage'),
      fact('Monomer (MMA) boiling point', '100.8', '°C', undefined, true),
      fact('Reaction steps', 'Initiation, propagation, chain transfer, termination (in order)'),
      fact('Bench curing', 'Done before boiling'),
    ],
    traps: [trap('P:L of 3:1 is by weight.', 'The notes say 3:1 by volume (about 2.5:1 by weight). Which the app shows is awaiting review.', true)],
    relatedLab: null,
  },
  {
    id: 'denture-porosities', set: 5, title: 'Denture base porosities', nickname: 'Gadde aur Unka Ilaaj',
    summary: 'Three porosities, three locations, three causes. Read the pattern: where it sits tells you why it formed.',
    tip: { en: 'Thick area means gas from boiling monomer. Thin area or surface means shrinkage. Chalky and frosty means evaporated monomer.', hi: 'Mota hissa = gaseous (monomer ubal gaya). Patla hissa/surface = shrinkage. Chalky frosty = granular (monomer ud gaya).' },
    keyFacts: [fact('Monomer boiling point', '100.8', '°C', undefined, true)],
    causeFix: [
      { defect: 'Gaseous porosity (thick areas)', cause: 'Monomer boils (100.8 °C) with rapid heating', fix: 'Heat slowly so the thick area never passes the boiling point', source: INF, reviewed: false, underReview: true },
      { defect: 'Shrinkage / contraction porosity (thin areas, surface)', cause: 'Lack of pressure, or too much monomer', fix: 'Apply adequate pressure and use the correct P:L ratio', source: INF, reviewed: false, underReview: true },
      { defect: 'Granular porosity (chalky, frosty)', cause: 'Monomer evaporation; flask opened in the dough stage', fix: 'Keep the mix covered and do not leave the flask open in the dough stage', source: INF, reviewed: false, underReview: true },
    ],
    traps: [], relatedLab: null,
  },
];
