// Numbers behind the four Graphs. Every entry carries source and reviewed:false (see REVIEW.md).
// Only these figures come from docs/source-notes.md: W/P 0.45 (Type II plaster), W/P 0.22 (Type IV die stone),
// inlay wax CTE about 350 x10^-6/C (highest), and the qualitative trends (ceramic steepest slope, pseudoplastic
// viscosity falls with shear rate, more W/P = weaker + more setting expansion). Every other number is a
// TEACHING APPROXIMATION in normalised units and is not measured data.
const SHAPE = 'Teaching shape in normalised units, not measured data; only the trend comes from docs/source-notes.md';

export const STRESS_NOTE = 'Teaching shapes, not measured data';
export const STRESS_SOURCE = SHAPE;

// points: [strain, stress] on 0..1 axes (normalised). marks: index into points for each labelled point.
export const STRESS = [
  { id: 'ceramic', name: 'Ceramic', color: '#5b4a8a',
    points: [[0, 0], [0.2, 0.86], [0.22, 0.92], [0.23, 0.95]], marks: { pl: 1, el: 1, ys: 2, uts: 3, fr: 3 },
    note: 'Brittle: almost no plastic zone, so every point bunches at the end.', source: SHAPE, reviewed: false },
  { id: 'cocr', name: 'Co-Cr', color: '#3b5ba5',
    points: [[0, 0], [0.12, 0.42], [0.14, 0.48], [0.2, 0.62], [0.4, 0.82], [0.58, 0.9], [0.66, 0.78]], marks: { pl: 1, el: 2, ys: 3, uts: 5, fr: 6 },
    note: 'Stiff alloy with a short plastic zone.', source: SHAPE, reviewed: false },
  { id: 'gold', name: 'Gold alloy', color: '#b8892b',
    points: [[0, 0], [0.1, 0.18], [0.12, 0.21], [0.18, 0.28], [0.45, 0.4], [0.75, 0.48], [0.9, 0.42]], marks: { pl: 1, el: 2, ys: 3, uts: 5, fr: 6 },
    note: 'Ductile: long plastic zone, so a large toughness area.', source: SHAPE, reviewed: false },
  { id: 'amalgam', name: 'Amalgam', color: '#66767a',
    points: [[0, 0], [0.08, 0.2], [0.1, 0.23], [0.14, 0.27], [0.22, 0.32], [0.3, 0.3]], marks: { pl: 1, el: 2, ys: 3, uts: 4, fr: 5 },
    note: 'Low strength, little plastic strain.', source: SHAPE, reviewed: false },
  { id: 'composite', name: 'Composite', color: '#2f6f73',
    points: [[0, 0], [0.1, 0.24], [0.12, 0.27], [0.17, 0.32], [0.24, 0.36], [0.3, 0.34]], marks: { pl: 1, el: 2, ys: 3, uts: 4, fr: 5 },
    note: 'Between amalgam and ceramic in this sketch.', source: SHAPE, reviewed: false },
  { id: 'acrylic', name: 'Acrylic', color: '#e07a5f',
    points: [[0, 0], [0.12, 0.1], [0.16, 0.12], [0.3, 0.17], [0.6, 0.22], [0.82, 0.2]], marks: { pl: 1, el: 2, ys: 3, uts: 4, fr: 5 },
    note: 'Flexible: shallow slope and a long plastic zone.', source: SHAPE, reviewed: false },
];
export const STRESS_POINTS = [
  { key: 'pl', label: 'Proportional limit', hint: 'Last point where stress is proportional to strain (Hooke straight line).' },
  { key: 'el', label: 'Elastic limit', hint: 'Greatest stress with full recovery; very close to the proportional limit.' },
  { key: 'ys', label: 'Yield strength', hint: 'Stress at a small permanent strain (0.2% offset).' },
  { key: 'uts', label: 'Ultimate tensile strength (UTS)', hint: 'Highest stress on the curve.' },
  { key: 'fr', label: 'Fracture', hint: 'The material breaks here.' },
];
export const STRESS_REMEMBER = {
  lines: ['Resilience is the area up to the proportional limit; toughness is the area up to fracture.', 'Steepest slope means most rigid: ceramic.'],
  tip: { en: 'Resilience = gadda (springy cushion). Toughness = wrestler (takes a beating).', hi: 'Resilience = gadda (dabao, wapas aa jaye). Toughness = wrestler (fracture tak jhelta hai).' },
  source: 'docs/source-notes.md Set 1', reviewed: false,
};

// Viscosity (relative units 0..100) at shear rate 0..1 (normalised). Linear between control points.
export const VISCOSITY = {
  rates: [0, 0.25, 0.5, 0.75, 1],
  curves: [
    { id: 'newtonian', name: 'Newtonian', color: '#3b5ba5', values: [50, 50, 50, 50, 50], note: 'Same viscosity at every shear rate (water).' },
    { id: 'pseudoplastic', name: 'Pseudoplastic', color: '#c0504d', values: [92, 52, 32, 22, 16], note: 'Viscosity falls as shear rate rises (ketchup, impression materials).' },
    { id: 'dilatant', name: 'Dilatant', color: '#2f7d4f', values: [14, 20, 32, 52, 85], note: 'Viscosity rises as shear rate rises.' },
  ],
  source: SHAPE, reviewed: false,
  remember: {
    lines: ['Pseudoplastic: viscosity drops as shear rate rises, so it flows when stressed and stays put at rest.', 'Newtonian is flat; dilatant thickens with stress.'],
    tip: { en: 'Ketchup logic: shake it and it flows.', hi: 'Ketchup logic: hilao to behta hai, rakh do to ruk jata hai.' },
    source: 'docs/source-notes.md Set 1', reviewed: false,
  },
};

// Gypsum Ulta Rule: relative strength and setting expansion (0..100 teaching index) vs W/P.
export const GYPSUM = {
  min: 0.2, max: 0.55, step: 0.01, start: 0.45,
  wp: [0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55],
  strength: [100, 85, 70, 56, 44, 34, 26, 20],
  expansion: [18, 28, 38, 50, 62, 74, 86, 98],
  markers: [
    { id: 'stone', label: 'Type IV die stone', wp: 0.22, source: 'docs/source-notes.md Set 7 (W/P 0.22); shown as a teaching approximation', reviewed: false },
    { id: 'plaster', label: 'Type II plaster', wp: 0.45, source: 'docs/source-notes.md Set 7 (W/P 0.45); shown as a teaching approximation', reviewed: false },
  ],
  source: 'Only the trends and the two markers come from docs/source-notes.md Set 7; curve values are teaching approximations on a 0 to 100 index, not measured data',
  reviewed: false,
  remember: {
    lines: ['Ulta rule: more water per powder gives a weaker set gypsum and more setting expansion.', 'Die stone uses little water (0.22); plaster uses more (0.45).'],
    tip: { en: 'Ulta rule: zyada paani, kamzor product.', hi: 'Ulta rule: paani zyada = strength kam, expansion zyada.' },
    source: 'docs/source-notes.md Set 7', reviewed: false,
  },
};

// Coefficient of thermal expansion, x10^-6 per degree C.
const CTE_APPROX = 'Approximate teaching value, needs review (not in docs/source-notes.md)';
export const CTE = {
  unit: 'x10^-6 per \u00B0C',
  items: [
    { id: 'tooth', name: 'Tooth', value: 11, source: CTE_APPROX, reviewed: false },
    { id: 'amalgam', name: 'Amalgam', value: 25, source: CTE_APPROX, reviewed: false },
    { id: 'composite', name: 'Composite', value: 35, source: CTE_APPROX, reviewed: false },
    { id: 'gold', name: 'Gold', value: 14, source: CTE_APPROX, reviewed: false },
    { id: 'porcelain', name: 'Porcelain', value: 12, source: CTE_APPROX, reviewed: false },
    { id: 'acrylic', name: 'Acrylic', value: 80, source: CTE_APPROX, reviewed: false },
    { id: 'wax', name: 'Inlay wax', value: 350, source: 'docs/source-notes.md Set 4: inlay wax CTE highest, about 350 x10^-6/\u00B0C', reviewed: false },
  ],
  remember: {
    lines: ['Inlay wax expands the most with heat, about 350 x10^-6 per \u00B0C, far above the rest.', 'Values here are approximate.'],
    tip: { en: 'Wax is the temperature drama queen.', hi: 'Wax garmi mein sabse zyada phoolta hai; isliye jaldi invest karo.' },
    source: 'docs/source-notes.md Set 4', reviewed: false,
  },
};
