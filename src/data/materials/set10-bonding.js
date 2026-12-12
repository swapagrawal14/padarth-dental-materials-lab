import { fact, trap } from './util.js';

export default [
  {
    id: 'advanced-impressions', set: 10, title: 'Advanced impressions', nickname: 'The Special Cases',
    summary: 'Cleft palate impressions use heavy body silicone. Palladium in addition silicone absorbs hydrogen. The material with the least shelf life is condensation silicone, not alginate.',
    tip: { en: 'Cleft palate needs heavy body. Palladium eats hydrogen. Shortest shelf life is condensation silicone.', hi: 'Cleft palate = heavy body silicone. Addition silicone ka palladium H2 absorb karta hai. Sabse kam shelf life = condensation silicone.' },
    keyFacts: [fact('Cleft palate', 'Heavy body silicone'), fact('Palladium in addition silicone', 'Absorbs H2'), fact('Least shelf life', 'Condensation silicone')],
    traps: [trap('Alginate has the least shelf life.', 'Wrong. Condensation silicone has the least shelf life.')],
    relatedLab: null,
  },
  {
    id: 'bonding', set: 10, title: 'Bonding agents', nickname: 'The Adhesive Family',
    summary: 'The functional monomer 10-MDP is common in modern adhesives. Dentin bonding agents carry both hydrophilic and hydrophobic parts. HEMA vapour alters neutrophil function.',
    tip: { en: 'DBA has a water-loving end and a water-hating end. 10-MDP bonds chemically. HEMA vapour affects neutrophils.', hi: 'DBA me hydrophilic + hydrophobic dono. 10-MDP yaad rakho. HEMA ki vapour neutrophil function badal deti hai.' },
    keyFacts: [
      fact('10-MDP', 'Functional adhesive monomer'),
      fact('Universal adhesive common monomer', 'Bis-GMA (as written in the notes)', '', undefined, true),
      fact('DBA', 'Hydrophilic + hydrophobic'),
      fact('HEMA vapour', 'Alters neutrophil function'),
    ],
    traps: [trap('Bis-GMA is the most common monomer in universal adhesives.', 'HEMA and 10-MDP are also very common. Wording awaiting review.', true)],
    relatedLab: null,
  },
];
