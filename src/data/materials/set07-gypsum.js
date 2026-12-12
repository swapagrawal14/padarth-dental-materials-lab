import { fact, trap } from './util.js';

export default [
  {
    id: 'gypsum-products', set: 7, title: 'Gypsum products and W/P', nickname: 'The Ulta Rule',
    summary: 'More water in the mix makes a weaker product with more setting expansion. Type II plaster uses 0.45 W/P and Type IV die stone 0.22.',
    tip: { en: 'Ulta rule: more water means weaker, yet more expansion.', hi: 'Ulta rule: paani zyada = kamzor, aur setting expansion zyada.' },
    keyFacts: [fact('W/P Type II plaster', '0.45'), fact('W/P Type IV die stone', '0.22'), fact('More W/P', 'Weaker, more setting expansion'), fact('Gypsum in boiling water (100 °C)', 'No reaction')],
    traps: [trap('Gypsum sets faster in boiling water.', 'At 100 °C there is no setting reaction.')],
    relatedLab: 'gypsum',
  },
  {
    id: 'accelerators-retarders', set: 7, title: 'Accelerators and retarders', nickname: 'The Speed Controls',
    summary: 'K2SO4, slurry water and ions in tap water speed setting. Borax, blood and saliva slow it. Green strength is the wet strength.',
    tip: { en: 'K2SO4 and slurry speed it up. Borax, blood and saliva slow it down.', hi: 'K2SO4 aur slurry water = tez. Borax, blood, saliva = dheere.' },
    keyFacts: [fact('Accelerators', 'K2SO4, slurry water, tap water (Ca/Mg ions)'), fact('Retarders', 'Borax, blood, saliva'), fact('Green / wet strength', 'Strength while still wet')],
    traps: [], relatedLab: 'gypsum',
  },
  {
    id: 'investments', set: 7, title: 'Investment materials', nickname: 'The Golden Rule',
    summary: 'Gypsum-bonded investment is for gold alloys. Phosphate-bonded is for Co-Cr and PFM alloys. Casting shrinkage is cancelled by setting, hygroscopic and thermal expansion.',
    tip: { en: 'Gold goes with gypsum. Co-Cr and PFM go with phosphate. Three expansions cancel the casting shrinkage.', hi: 'Gold = gypsum bonded. Co-Cr/PFM = phosphate bonded. Setting + hygroscopic + thermal expansion milke shrinkage cancel karte hain.' },
    keyFacts: [
      fact('Gold alloys', 'Gypsum-bonded investment'),
      fact('Co-Cr / PFM', 'Phosphate-bonded (MgO + ammonium phosphate)'),
      fact('Ammonia gas', 'Released by phosphate investment'),
      fact('Colloidal silica liquid', 'Increases strength and expansion'),
      fact('Hygroscopic expansion', 'Doubles when set in water'),
      fact('Casting shrinkage compensation', 'Setting + hygroscopic + thermal expansion'),
      fact('Refractory', 'Silica (quartz / cristobalite)'),
      fact('Gypsum investment thermal expansion', '1.1–1.6', '%'),
    ],
    traps: [], relatedLab: 'casting',
  },
];
