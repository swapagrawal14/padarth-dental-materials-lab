import { fact, trap } from './util.js';

export default [
  {
    id: 'brittleness', set: 1, title: 'Brittleness', nickname: 'The Egoistic Material',
    summary: 'Brittleness is the inability to sustain plastic deformation. The material bends a little and then breaks, like glass.',
    tip: { en: 'Egoistic material: it will not bend even a little. Bend it slightly and it snaps.', hi: 'Egoistic material jhukta nahi. Thoda jhukne se TOOT, jaise shisha.' },
    keyFacts: [fact('Definition', 'Inability to sustain plastic deformation'), fact('Everyday example', 'Glass (shisha)')],
    traps: [], relatedLab: null,
  },
  {
    id: 'ceramic-rigidity', set: 1, title: 'Rigidity and hardness of ceramic', nickname: 'The Ghamandi Kid (Topper)',
    summary: 'Ceramic is the topper of the class. It has the steepest stress-strain slope (most rigid) and the highest Knoop hardness.',
    tip: { en: 'Ceramic is the proud topper: stiffest slope, hardest on Knoop. Knoop indenter is rhomboid, so think ceramic tiles.', hi: 'Ceramic ghamandi kid hai, topper. Sabse zyada slope, sabse zyada Knoop hardness. Knoop = rhomboid, ceramic tiles wali trick.' },
    keyFacts: [fact('Stress-strain slope', 'Highest (most rigid)'), fact('Knoop hardness', 'Highest'), fact('Knoop indenter shape', 'Rhomboid')],
    traps: [], relatedLab: null,
  },
  {
    id: 'resilience-toughness', set: 1, title: 'Resilience vs toughness', nickname: 'Gadda vs Wrestler',
    summary: 'Resilience is the energy absorbed within the proportional limit. Toughness is the energy absorbed up to fracture.',
    tip: { en: 'Resilience is the mattress (gadda): it springs back. Toughness is the wrestler: he takes hits until he finally breaks.', hi: 'Resilience = gadda, proportional limit tak energy leta hai. Toughness = wrestler, fracture hone tak energy leta hai.' },
    keyFacts: [fact('Resilience', 'Energy absorbed within the proportional limit'), fact('Toughness', 'Energy absorbed before fracture')],
    traps: [], relatedLab: null,
  },
  {
    id: 'pseudoplastic', set: 1, title: 'Pseudoplastic flow', nickname: 'Ketchup Logic',
    summary: 'In a pseudoplastic material viscosity decreases as strain rate increases. Impression tray materials behave this way.',
    tip: { en: 'Ketchup logic: shake or squeeze it harder and it flows easier.', hi: 'Ketchup logic: jitna zor se dabao ya hilao, utna aasani se behta hai.' },
    keyFacts: [fact('Viscosity vs strain rate', 'Decreases as strain rate increases'), fact('Seen in', 'Impression tray materials')],
    traps: [], relatedLab: null,
  },
];
