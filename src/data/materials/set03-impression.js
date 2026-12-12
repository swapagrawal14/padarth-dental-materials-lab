import { fact, trap } from './util.js';

export default [
  {
    id: 'alginate', set: 3, title: 'Alginate', nickname: 'The Gareeb (Poor Man\'s Impression)',
    summary: 'Alginate contains diatomaceous earth as filler. It must be poured immediately. Left in water it gives a rough cast surface.',
    tip: { en: 'Poor man\'s material: pour it at once, do not leave it soaking.', hi: 'Gareeb material: turant pour karo. Paani me chhodoge to cast surface rough.' },
    keyFacts: [fact('Filler', 'Diatomaceous earth'), fact('Left in water', 'Rough cast surface')],
    traps: [trap('Pouring after 3 h in 100% humidity is correct.', 'Incorrect. Alginate should be poured immediately.')],
    relatedLab: null,
  },
  {
    id: 'elastomers', set: 3, title: 'Elastomeric impression materials', nickname: 'Silicones and Polyether',
    summary: 'Condensation silicone shrinks the most and is the least accurate. Addition silicone shrinks the least and is the most accurate. Polyether is very hydrophilic.',
    tip: { en: 'Condensation is the worst on shrinkage and shelf life. Addition is the best. Never soak polyether in chloride disinfectant.', hi: 'Condensation = sabse zyada contraction, sabse kharab accuracy, sabse kam shelf life. Addition = sabse kam contraction, best accuracy. Polyether ko chloride me dubo ke disinfect mat karo, phool jayega.' },
    keyFacts: [
      fact('Condensation silicone', 'Highest linear contraction, worst accuracy, least shelf life'),
      fact('Addition silicone', 'Lowest contraction, best accuracy'),
      fact('Polyether', 'Very hydrophilic; swells in chloride immersion'),
    ],
    traps: [trap('Disinfect polyether by immersing it in chloride solution.', 'It swells. Do not disinfect polyether by immersion in chloride.')],
    relatedLab: null,
  },
];
