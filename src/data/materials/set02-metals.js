import { fact, trap } from './util.js';

export default [
  {
    id: 'stainless-steel', set: 2, title: 'Stainless steel 18-8', nickname: 'The 18-8 Squad',
    summary: 'Chromium gives corrosion resistance, nickel stabilizes the austenite structure, and titanium stabilizes carbon so the steel does not weaken.',
    tip: { en: '18 chromium fights corrosion, 8 nickel keeps austenite, titanium ties up carbon.', hi: '18 Cr = corrosion se bachao, 8 Ni = austenite stable, Ti = carbon ko pakad ke rakhta hai (sensitization nahi).' },
    keyFacts: [fact('Chromium', '18', '%'), fact('Nickel', '8', '%'), fact('Cr role', 'Corrosion resistance'), fact('Ni role', 'Stabilizes austenite'), fact('Ti role', 'Stabilizes carbon, prevents sensitization (weakness)')],
    traps: [], relatedLab: null,
  },
  {
    id: 'cocr', set: 2, title: 'Cobalt-chromium', nickname: 'The Rockstar',
    summary: 'Co-Cr is hardness-tested on the Rockwell scale. Its passivity comes from a chromium oxide layer.',
    tip: { en: 'Rockstar: Rock-well hardness, and a chromium oxide shield makes it passive.', hi: 'Rockstar = Rockwell hardness test. Chromium oxide ki parat se passivity.' },
    keyFacts: [fact('Hardness test', 'Rockwell'), fact('Passivity from', 'Chromium oxide layer')],
    traps: [trap('Overheated Co-Cr: elongation increases but yield strength decreases (as written in the notes).',
      'Many textbooks say overheating or excess carbon makes it brittle, so elongation decreases. Awaiting review.', true)],
    relatedLab: 'casting',
  },
  {
    id: 'gold-alloys', set: 2, title: 'Gold alloys', nickname: 'The Pale Gold',
    summary: 'Palladium whitens a gold alloy.',
    tip: { en: 'Palladium makes gold pale.', hi: 'Palladium dalo to gold safed (white) ho jata hai.' },
    keyFacts: [fact('Palladium effect', 'Whitens the alloy')],
    traps: [], relatedLab: null,
  },
];
