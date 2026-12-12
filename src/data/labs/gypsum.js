// Lab 1 Mishran (Gypsum): variables, coefficients and levels.
// Only the trends in docs/source-notes.md Set 7 are facts (Ulta Rule, W/P 0.45 and 0.22, accelerators,
// retarders, no reaction at 100 C). Every other number is a teaching approximation. Each entry carries
// a source and reviewed:false, and is listed in REVIEW.md.
const NOTES = 'docs/source-notes.md Set 7';
const APPROX = 'Teaching approximation, not measured data; see REVIEW.md';
const TEXT = 'Standard textbook value (Phillips / Craig); not in docs/source-notes.md; see REVIEW.md';
const e = (o) => ({ ...o, reviewed: false });

export const WP = { min: 0.2, max: 0.55, step: 0.01, source: 'Task brief range; slider limits only', reviewed: false };

// baseSetting and baseWorking are minutes at the recommended W/P, 20 C, 60 s hand mix.
export const PRODUCTS = [
  e({ id: 'plaster', name: 'Type II plaster', short: 'Type II', recWP: 0.45, baseWorking: 3.5, baseSetting: 12, source: `${NOTES} (W/P 0.45); times: ${APPROX}` }),
  e({ id: 'stone', name: 'Type III stone', short: 'Type III', recWP: 0.3, baseWorking: 3.5, baseSetting: 10, source: `W/P 0.30 is a ${TEXT} (commonly quoted 0.28 to 0.30); times: ${APPROX}` }),
  e({ id: 'diestone', name: 'Type IV die stone', short: 'Type IV', recWP: 0.22, baseWorking: 3, baseSetting: 9, source: `${NOTES} (W/P 0.22); times: ${APPROX}` }),
];

// timeMul: multiplies setting time. noSet: no reaction.
export const TEMPS = [
  e({ id: 20, label: '20 \u00B0C', timeMul: 1, source: `Room temperature reference; ${APPROX}` }),
  e({ id: 37, label: '37 \u00B0C', timeMul: 0.85, source: `Warm water slightly faster; ${APPROX}` }),
  e({ id: 100, label: '100 \u00B0C', noSet: true, timeMul: 1, source: `${NOTES}: gypsum in boiling water, no reaction` }),
];

// timeMul on setting time; strengthMul on strength; surface: forced surface quality if not rinsed away.
export const ADDITIVES = [
  e({ id: 'none', label: 'None', kind: 'none', timeMul: 1, strengthMul: 1, source: 'Reference' }),
  e({ id: 'k2so4', label: 'K2SO4', kind: 'accelerator', timeMul: 0.5, strengthMul: 1, source: `${NOTES} (accelerator); factor: ${APPROX}` }),
  e({ id: 'slurry', label: 'Slurry water', kind: 'accelerator', timeMul: 0.6, strengthMul: 1, source: `${NOTES} (accelerator); factor: ${APPROX}` }),
  e({ id: 'tap', label: 'Tap water', kind: 'accelerator', timeMul: 0.85, strengthMul: 1, source: `${NOTES} (Ca/Mg ions accelerate); factor: ${APPROX}` }),
  e({ id: 'borax', label: 'Borax', kind: 'retarder', timeMul: 1.9, strengthMul: 0.95, source: `${NOTES} (retarder); factors: ${APPROX}` }),
  e({ id: 'saliva', label: 'Saliva / blood', kind: 'contaminant', timeMul: 1.5, strengthMul: 0.7, surface: 'chalky', source: `${NOTES} (retarder); soft chalky surface and factors: ${APPROX}` }),
];

// Mixing: hand or vacuum, time in seconds, vibration. Porosity is a 0 to 100 bubble index.
export const MIXING = {
  methods: [
    e({ id: 'hand', label: 'Hand', porosity: 14, source: `Hand mixing traps air; ${APPROX}` }),
    e({ id: 'vacuum', label: 'Vacuum', porosity: 4, source: `Vacuum mixing removes air; ${APPROX}` }),
  ],
  time: e({ min: 20, max: 120, step: 5, start: 60, ideal: [45, 90], timeMulPerSec: -0.003, expansionPerSec: 0.1, shortPenalty: 10, source: `${TEXT} (longer spatulation: faster set, more expansion); numbers: ${APPROX}` }),
  vibration: e({ off: 30, on: 0, source: `No vibration leaves air bubbles; ${APPROX}` }),
  basePorosity: e({ value: 8, perWP: 40, source: APPROX }),
  strengthLossPerPorosity: e({ value: 0.003, source: APPROX }),
};

// Result thresholds (0 to 100 indexes) and star cuts (SPEC 4.2).
export const RULES = {
  stars: e({ one: 60, two: 80, three: 95, source: 'SPEC 4.2' }),
  rough: e({ porosity: 35, source: APPROX }),
  workingFraction: e({ value: 0.3, source: `Working time as a share of setting time; ${APPROX}` }),
  finalSetMul: e({ value: 1.5, source: `Final set after initial set; ${APPROX}` }),
  highStrength: e({ value: 85, source: `Pass bar for "strength high"; ${APPROX}` }),
  lowExpansion: e({ value: 35, source: `Pass bar for "expansion low"; ${APPROX}` }),
  maxPorosity: e({ value: 25, source: `Pass bar for smooth surface; ${APPROX}` }),
};

const tip = (en, hi) => ({ en, hi });
const why = (lines, t) => ({ lines, tip: t });

// Levels. targets: minStrength, maxExpansion, maxPorosity, surface, maxSetting, minSetting (minutes).
export const LEVELS = [
  e({
    id: 1, title: 'Perfect die', goal: 'Make a Type IV die at the right W/P. Pass if strength is high and expansion is low.',
    start: { product: 'diestone', wp: 0.4, temp: 20, additive: 'none', method: 'hand', time: 60, vibration: false },
    locked: ['product'], targets: { minStrength: 85, maxExpansion: 35, maxPorosity: 25, surface: 'smooth' },
    why: why(['Die stone needs little water: W/P 0.22.', 'Less water gives a denser, stronger set and less setting expansion.', 'Vacuum mixing and vibration take the bubbles out of the surface.'],
      tip('Die stone = kam paani, zyada strength.', 'Die stone me paani kam (0.22): strength zyada, expansion kam.')),
    source: 'Task brief level 1; thresholds in RULES',
  }),
  e({
    id: 2, title: 'Ulta Rule', goal: 'Your senior says add extra water. Do it, then compare with your level 1 die.',
    start: { product: 'diestone', wp: 0.22, temp: 20, additive: 'none', method: 'vacuum', time: 60, vibration: true },
    locked: ['product', 'temp', 'additive', 'method', 'time', 'vibration'], extraWater: 0.1, compareWith: 1,
    targets: { minExtraWP: 0.06, predictionBonus: 30 },
    prediction: { q: 'With extra water, the die will be...', options: ['Stronger and expand less', 'Weaker and expand more', 'Same strength'], answer: 1 },
    why: why(['More water per powder (higher W/P) gives a weaker set gypsum.', 'Setting expansion also rises with W/P: the Ulta Rule.', 'The extra water leaves tiny pores when it evaporates.'],
      tip('Ulta rule: zyada paani, kamzor product.', 'Ulta rule: paani zyada = strength kam, expansion zyada.')),
    source: 'Task brief level 2; Ulta Rule from docs/source-notes.md Set 7',
  }),
  e({
    id: 3, title: 'Speed controls', goal: 'Stage 1: the lab is in a hurry, pick the right accelerator. Stage 2: the mix sets too fast for a big case, slow it with borax.',
    start: { product: 'plaster', wp: 0.45, temp: 20, additive: 'none', method: 'vacuum', time: 60, vibration: true },
    locked: ['product', 'wp', 'temp', 'method', 'time', 'vibration'],
    stages: [
      { id: 'hurry', text: 'Hurry: the cast must be set within 8 minutes.', targets: { maxSetting: 8 }, kinds: ['accelerator'] },
      { id: 'slow', text: 'Big case: you need at least 16 minutes before it sets.', targets: { minSetting: 16 }, kinds: ['retarder'], expectAdditive: 'borax' },
    ],
    why: why(['K2SO4, slurry water and Ca/Mg ions in tap water speed setting.', 'Borax, blood and saliva slow it down.', 'Pick the control that matches the clinical need.'],
      tip('K2SO4 aur slurry = tez. Borax, saliva = dheere.', 'K2SO4 aur slurry water = tez. Borax, blood, saliva = dheere.')),
    source: 'Task brief level 3; accelerators and retarders from docs/source-notes.md Set 7; time windows: ' + APPROX,
  }),
  e({
    id: 4, title: 'Contamination', goal: 'The impression has saliva in it. See the soft, chalky cast, then fix it: rinse and disinfect, and pour again.',
    start: { product: 'diestone', wp: 0.22, temp: 20, additive: 'saliva', rinsed: false, disinfected: false, method: 'vacuum', time: 60, vibration: true },
    locked: ['product', 'wp', 'temp', 'method', 'time', 'vibration'],
    targets: { minStrength: 85, maxExpansion: 35, maxPorosity: 25, surface: 'smooth', needRinse: true, needDisinfect: true },
    why: why(['Saliva and blood retard the set and leave a soft, chalky surface.', 'Rinse the impression under running water, then disinfect it before pouring.', 'A clean impression gives a hard, smooth die.'],
      tip('Saliva = soft chalky die. Pehle rinse, phir disinfect.', 'Impression me saliva/blood = soft chalky die. Pehle rinse, phir disinfect, tab pour.')),
    source: 'Task brief level 4; saliva/blood as retarders from docs/source-notes.md Set 7; rinse and disinfect are standard practice (REVIEW.md)',
  }),
  e({
    id: 5, title: 'Boss case', goal: 'A random case card hides 3 mistakes: bad W/P, wrong water temperature, no vibration. Find and fix all three.',
    locked: [], targets: { maxPorosity: 25, surface: 'smooth', mistakes: ['wp', 'temp', 'vibration'] },
    boss: {
      wpOffset: [0.1, 0.14], badTemp: 100, badVibration: false, wpTolerance: 0.03,
      cases: [
        { product: 'plaster', text: 'Study model for a partial denture. Plaster mixed by a new assistant.' },
        { product: 'stone', text: 'Diagnostic cast for a crown prep. Stone poured in a rush.' },
        { product: 'diestone', text: 'Working die for a bridge. The die looks soft and bubbly.' },
      ],
    },
    why: why(['Too much water weakens the set (Ulta Rule).', 'Boiling water (100 \u00B0C) stops the setting reaction.', 'Without vibration, air stays as bubbles on the surface.'],
      tip('Teen galtiyan: paani, garam paani, vibration.', 'Teen galtiyan: W/P zyada, 100 \u00B0C paani, vibration nahi.')),
    source: 'Task brief level 5; offsets and tolerance: ' + APPROX,
  }),
];
