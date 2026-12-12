// Level setup and scoring for the gypsum lab. Pure functions (no DOM): rules live in
// src/data/labs/gypsum.js, physics in model.js.
import { LEVELS } from '../../data/labs/gypsum.js';
import { simulate, scoreResult, scoreUlta, starsFor, bossCase, bossMistakes, recommendedWP, DEFAULT_INPUTS } from './model.js';

const ALL = ['product', 'wp', 'temp', 'additive', 'method', 'time', 'vibration', 'rinse'];
export const LEVEL_COUNT = LEVELS.length;
export const atlasLink = (n) => (n === 3 ? '#/atlas/accelerators-retarders' : '#/atlas/gypsum-products');

// Best-case reference for a product: right W/P, vacuum, vibration, room temperature.
export const idealFor = (product) => simulate({ product, wp: recommendedWP(product), temp: 20, additive: 'none', method: 'vacuum', time: 60, vibration: true });

// 0..100 closeness to the ideal die. Used for stars when every target is met.
export function qualityScore(r) {
  const ideal = idealFor(r.inputs.product);
  const loss = Math.max(0, ideal.strength - r.strength) + Math.max(0, r.expansion - ideal.expansion) + Math.max(0, r.porosity - ideal.porosity) / 2;
  return Math.max(0, Math.round(100 - loss));
}

const lock = (...keys) => keys;
const unlockOnly = (...open) => ALL.filter((k) => !open.includes(k));

export function buildLevel(n, seed = Date.now()) {
  const def = LEVELS.find((l) => l.id === n);
  if (!def) return null;
  const start = { ...DEFAULT_INPUTS, ...def.start };
  const base = { n, def, atlas: atlasLink(n), boss: null, prediction: def.prediction || null };
  if (n === 1) return { ...base, stages: [{ key: 'make', text: def.goal, inputs: start, locked: lock('product', 'rinse'), targets: def.targets, graded: true }] };
  if (n === 2) return { ...base, stages: [{ key: 'extra', text: def.goal, inputs: start, locked: unlockOnly('wp'), targets: def.targets, graded: true }] };
  if (n === 3) {
    return { ...base, stages: def.stages.map((s) => ({ key: s.id, text: s.text, inputs: { ...start }, locked: unlockOnly('additive'), targets: s.targets, kinds: s.kinds, expectAdditive: s.expectAdditive, graded: true })) };
  }
  if (n === 4) {
    return {
      ...base,
      stages: [
        { key: 'see', text: 'Pour as it is. Watch what saliva does.', inputs: start, locked: [...ALL], targets: {}, graded: false },
        { key: 'fix', text: 'Now fix it: rinse and disinfect the impression, then pour again.', inputs: { ...start }, locked: unlockOnly('rinse'), targets: def.targets, graded: true },
      ],
    };
  }
  const b = bossCase(((Number(seed) || 1) * 2654435761) >>> 0);
  return { ...base, boss: b, stages: [{ key: 'boss', text: b.card.text, inputs: { ...b.inputs }, locked: [], targets: def.targets, graded: true }] };
}

const pct = (v) => Math.max(0, Math.min(100, v));

// Grade one finished stage. Returns {score, stars, pass, failed}.
export function gradeStage(lv, stage, result, ctx = {}) {
  if (lv.n === 2) return scoreUlta(lv.def, result, !!ctx.predictionCorrect);
  const g = scoreResult(result, stage.targets);
  if (stage.expectAdditive && result.inputs.additive !== stage.expectAdditive) { g.pass = false; g.failed = [...g.failed, 'expectAdditive']; g.score = Math.min(g.score, 50); }
  if (lv.n === 3) { g.stars = starsFor(g.score); return g; }
  if (g.pass) { g.score = Math.max(60, qualityScore(result)); g.stars = starsFor(g.score); }
  return g;
}

// Final outcome across graded stage runs: [{stage, result, grade}].
export function evaluate(lv, runs) {
  const graded = runs.filter((r) => r.stage.graded);
  const score = Math.round(graded.reduce((s, r) => s + r.grade.score, 0) / (graded.length || 1));
  const pass = graded.length > 0 && graded.every((r) => r.grade.pass);
  const last = runs[runs.length - 1];
  const mistakes = lv.n === 5 ? bossMistakes(last.result.inputs) : [];
  const stars = pass ? Math.max(1, starsFor(score)) : 0;
  return { pass, score: pct(score), stars, failed: graded.flatMap((r) => r.grade.failed), mistakes };
}

export const BOSS_LABELS = { wp: 'Bad W/P ratio', temp: 'Wrong water temperature (100 \u00B0C)', vibration: 'No vibration' };
