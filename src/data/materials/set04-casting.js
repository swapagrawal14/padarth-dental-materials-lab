import { fact, trap } from './util.js';

const INF = 'Master Cheat Codes; cause/fix wording partly inferred, see REVIEW.md';

export default [
  {
    id: 'casting-defects', set: 4, title: 'Casting defects: cause and fix', nickname: 'Defect Detective',
    summary: 'Each casting defect points to one cause and one fix. Learn them as pairs.',
    tip: { en: 'Match the defect to its fix: reservoir, debubblizer, 45 degree sprue, venting, no overheating.', hi: 'Defect dekho, fix yaad karo: reservoir, debubblizer, sprue 45° (90° nahi), venting, overheating nahi.' },
    keyFacts: [fact('Sprue angle', '45°, not 90°')],
    causeFix: [
      { defect: 'Localized shrinkage porosity', cause: 'Thick section is not fed with molten metal as it freezes', fix: 'Add a wax reservoir', source: INF, reviewed: false, underReview: true },
      { defect: 'Nodules on the inner surface', cause: 'Air bubbles on the wax pattern or in the investment', fix: 'Use a surfactant / debubblizer', source: INF, reviewed: false, underReview: true },
      { defect: 'Suck-back porosity', cause: 'Sprue attached at 90°', fix: 'Attach the sprue at 45°, not 90°', source: INF, reviewed: false, underReview: true },
      { defect: 'Back pressure porosity (outer surface)', cause: 'Inadequate venting', fix: 'Provide adequate venting', source: INF, reviewed: false, underReview: true },
      { defect: 'Gas inclusion / pinhole porosity', cause: 'Overheating the metal', fix: 'Do not overheat the metal', source: INF, reviewed: false, underReview: true },
    ],
    traps: [], relatedLab: 'casting',
  },
  {
    id: 'investment-overheat', set: 4, title: 'Gypsum investment above 700 °C', nickname: 'The Sulfur Disaster',
    summary: 'Gypsum-bonded investment must not be heated above 700 °C. CaSO4 decomposes and releases sulfur gas, which ruins a gold alloy.',
    tip: { en: 'Above 700 °C gypsum breaks down and sulfur wrecks the gold.', hi: '700 °C ke upar gypsum toot ta hai, sulfur gas banti hai, gold alloy barbaad.' },
    keyFacts: [fact('Limit for gypsum investment', '700', '°C'), fact('Above the limit', 'CaSO4 decomposes, sulfur gas, gold alloy ruined')],
    traps: [trap('Gypsum investment can be burned out above 700 °C for gold alloys.', 'CaSO4 decomposes and sulfur gas contaminates the gold alloy.')],
    relatedLab: 'casting',
  },
  {
    id: 'waxes', set: 4, title: 'Dental waxes', nickname: 'The Memory Wax',
    summary: 'Sticky wax is a processing wax used for joining. Inlay wax has stress relaxation (memory) and the highest thermal expansion of dental materials.',
    tip: { en: 'Sticky wax joins. Inlay wax remembers its stress and tries to spring back.', hi: 'Sticky wax = processing wax, jodne ke liye. Inlay wax ko stress yaad rehta hai (memory), isliye relax hoke distort hota hai.' },
    keyFacts: [
      fact('Sticky wax', 'Processing wax, used for joining'),
      fact('Inlay wax stress relaxation', 'Present (wax memory)'),
      fact('Inlay wax CTE', '~350', '×10⁻⁶/°C', undefined, true),
    ],
    traps: [trap('Inlay wax has the highest thermal expansion among dental materials (~350×10⁻⁶/°C).', 'Figure and the "highest" claim are awaiting review.', true)],
    relatedLab: 'casting',
  },
];
