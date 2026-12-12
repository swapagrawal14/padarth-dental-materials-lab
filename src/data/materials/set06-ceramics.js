import { fact, trap } from './util.js';

export default [
  {
    id: 'colour', set: 6, title: 'Colour phenomena', nickname: 'The Shade Illusions',
    summary: 'Metamerism is a colour match that changes with the light source. Bezold-Brücke effect is a hue shift when intensity changes.',
    tip: { en: 'Metamerism: same colour, new light, new look. Bezold-Brücke: brighter light shifts the hue.', hi: 'Metamerism = light source badli, shade badal gaya. Bezold-Brücke = intensity badli, hue shift.' },
    keyFacts: [fact('Metamerism', 'Match changes with the light source'), fact('Bezold-Brücke effect', 'Intensity change causes a hue shift')],
    traps: [], relatedLab: null,
  },
  {
    id: 'zirconia', set: 6, title: 'Zirconia transformation toughening', nickname: 'The Self-Healing Ceramic',
    summary: 'Under stress zirconia changes from tetragonal to monoclinic. The volume increase squeezes the crack shut.',
    tip: { en: 'Tetragonal turns monoclinic, swells, and closes the crack.', hi: 'Tetragonal se monoclinic, volume badhta hai, crack khud band.' },
    keyFacts: [fact('Transformation', 'Tetragonal to monoclinic'), fact('Effect', 'Volume increase closes the crack')],
    traps: [], relatedLab: null,
  },
  {
    id: 'ceramic-misc', set: 6, title: 'Glazing, Weibull and boric oxide', nickname: 'The Odds and Ends',
    summary: 'Glazing finishes the surface. Weibull analysis handles brittle flaws. Enamel has the highest surface energy. Boric oxide is a glass former that lowers fusion temperature.',
    tip: { en: 'Boric oxide: glass former, lowers fusion temperature, lowers viscosity. Never "increases".', hi: 'Boric oxide glass former hai, fusion temperature aur viscosity ghatata hai. "Increases" likha ho to galat.' },
    keyFacts: [
      fact('Glazing', 'Surface finishing of ceramic'),
      fact('Weibull analysis', 'Used for brittle flaws'),
      fact('Highest surface energy', 'Enamel'),
      fact('Boric oxide', 'Glass former; lowers fusion temperature; reduces viscosity'),
    ],
    traps: [trap('Boric oxide increases viscosity.', 'False. Boric oxide reduces viscosity and lowers the fusion temperature.')],
    relatedLab: null,
  },
];
