// Gypsum lab simulation: pure functions, no DOM, no three. All numbers are teaching approximations
// from src/data/labs/gypsum.js. The strength and expansion curves are the ones on the Graphs page.
import { GYPSUM as CURVE } from '../../data/graphs.js';
import { PRODUCTS, TEMPS, ADDITIVES, MIXING, RULES, LEVELS } from '../../data/labs/gypsum.js';

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const round1 = (v) => Math.round(v * 10) / 10;
const byId = (list, id) => list.find((x) => x.id === id);

function lerpAt(xs, ys, x) {
  if (x <= xs[0]) return ys[0];
  for (let i = 1; i < xs.length; i++) if (x <= xs[i]) return ys[i - 1] + (ys[i] - ys[i - 1]) * ((x - xs[i - 1]) / (xs[i] - xs[i - 1]));
  return ys[ys.length - 1];
}

export const DEFAULT_INPUTS = { product: 'diestone', wp: 0.22, temp: 20, additive: 'none', rinsed: false, disinfected: false, method: 'hand', time: MIXING.time.start, vibration: false };

export const getProduct = (id) => byId(PRODUCTS, id);
export const recommendedWP = (id) => getProduct(id).recWP;

export function starsFor(score) {
  const s = RULES.stars;
  return score >= s.three ? 3 : score >= s.two ? 2 : score >= s.one ? 1 : 0;
}

// Contamination only counts if the impression was not rinsed.
export function activeAdditive(inputs) {
  const a = byId(ADDITIVES, inputs.additive) || ADDITIVES[0];
  return a.kind === 'contaminant' && inputs.rinsed ? ADDITIVES[0] : a;
}

export function porosityOf(inputs) {
  const m = byId(MIXING.methods, inputs.method) || MIXING.methods[0];
  const t = MIXING.time;
  const short = inputs.time < t.ideal[0] ? t.shortPenalty : 0;
  const v = MIXING.basePorosity.value + MIXING.basePorosity.perWP * (inputs.wp - 0.2) + m.porosity + (inputs.vibration ? MIXING.vibration.on : MIXING.vibration.off) + short;
  return clamp(v, 0, 100);
}

export function simulate(raw) {
  const inputs = { ...DEFAULT_INPUTS, ...raw };
  const product = getProduct(inputs.product);
  const temp = byId(TEMPS, inputs.temp) || TEMPS[0];
  const add = activeAdditive(inputs);
  const flags = [];
  const wp = clamp(inputs.wp, 0.2, 0.55);
  const noSet = !!temp.noSet;

  const porosity = porosityOf(inputs);
  const mixSec = inputs.time - MIXING.time.start;
  const settingRaw = product.baseSetting * (1 + 2 * (wp - product.recWP)) * temp.timeMul * add.timeMul * (1 + MIXING.time.timeMulPerSec * mixSec);
  const settingTime = noSet ? null : round1(Math.max(1, settingRaw));
  const workingTime = noSet ? null : round1(Math.max(0.5, settingTime * RULES.workingFraction.value));

  const porosityFactor = 1 - MIXING.strengthLossPerPorosity.value * porosity;
  const strength = noSet ? 0 : Math.round(clamp(lerpAt(CURVE.wp, CURVE.strength, wp) * add.strengthMul * porosityFactor, 0, 100));
  const expansion = noSet ? 0 : Math.round(clamp(lerpAt(CURVE.wp, CURVE.expansion, wp) + MIXING.time.expansionPerSec * mixSec, 0, 100));

  let surface = 'smooth';
  if (noSet) surface = 'unset';
  else if (add.surface) surface = add.surface;
  else if (porosity > RULES.rough.porosity) surface = 'rough';

  if (noSet) flags.push('noSet');
  if (add.surface === 'chalky') flags.push('chalky');
  if (add.kind === 'contaminant') flags.push('contaminated');
  if (inputs.additive === 'saliva' && !inputs.disinfected) flags.push('notDisinfected');
  if (wp > product.recWP + 0.03) flags.push('tooMuchWater');
  if (wp < product.recWP - 0.03) flags.push('tooLittleWater');
  if (porosity > RULES.maxPorosity.value) flags.push('bubbles');
  if (!inputs.vibration) flags.push('noVibration');
  if (inputs.method === 'hand') flags.push('handMixed');
  if (temp.noSet) flags.push('boilingWater');

  return { inputs, workingTime, settingTime, strength, expansion, porosity: Math.round(porosity), noSet, surface, flags };
}

// Visual state at `elapsed` minutes after mixing. consistency 0 thin to 1 solid, gloss 0..1, heat 0..1.
export function mixState(elapsed, result) {
  const wp = result.inputs.wp;
  const thin = clamp((wp - 0.2) / 0.35);
  const start = 0.55 - 0.45 * thin;
  const gloss0 = 0.55 + 0.4 * thin;
  if (result.noSet) return { consistency: start, gloss: gloss0, heat: 0, phase: 'liquid' };
  const set = result.settingTime;
  const t = Math.max(0, elapsed);
  const work = result.workingTime;
  const consistency = t >= set ? 1 : clamp(start + (1 - start) * Math.pow(t / set, 2));
  const gloss = t >= set ? 0 : gloss0 * (1 - Math.pow(t / set, 3));
  const finalSet = set * RULES.finalSetMul.value;
  const peak = set * 1.25;
  const heat = t < work ? 0 : t <= peak ? clamp((t - work) / (peak - work)) : clamp(1 - (t - peak) / (finalSet * 1.5 - peak));
  const phase = t < work ? 'working' : t < set ? 'thickening' : t < finalSet ? 'initial set' : 'final set';
  return { consistency, gloss, heat, phase };
}

const CHECKS = {
  minStrength: (r, v) => r.strength >= v,
  maxExpansion: (r, v) => r.expansion <= v,
  maxPorosity: (r, v) => r.porosity <= v,
  surface: (r, v) => r.surface === v,
  maxSetting: (r, v) => !r.noSet && r.settingTime <= v,
  minSetting: (r, v) => !r.noSet && r.settingTime >= v,
  mistakes: (r) => bossMistakes(r.inputs).length === 0,
  needRinse: (r) => !!r.inputs.rinsed,
  needDisinfect: (r) => !!r.inputs.disinfected,
};

// Score 0..100 = share of satisfied targets (each equal weight), zero if nothing set.
export function scoreResult(result, targets) {
  const keys = Object.keys(targets).filter((k) => CHECKS[k]);
  const failed = keys.filter((k) => !CHECKS[k](result, targets[k]));
  const score = result.noSet ? 0 : keys.length ? Math.round(100 * (keys.length - failed.length) / keys.length) : 0;
  return { score, stars: starsFor(score), pass: failed.length === 0 && !result.noSet, failed };
}

// Level 2: 70 for pouring with clearly more water, plus the prediction bonus.
export function scoreUlta(level, result, predictionCorrect) {
  const rec = recommendedWP(result.inputs.product);
  const extra = result.inputs.wp - rec >= level.targets.minExtraWP;
  const score = (extra ? 100 - level.targets.predictionBonus : 0) + (predictionCorrect ? level.targets.predictionBonus : 0);
  return { score, stars: starsFor(score), pass: extra, failed: extra ? [] : ['minExtraWP'] };
}

// Boss: seeded random case with 3 hidden mistakes.
function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

export function bossCase(seed = Date.now()) {
  const b = LEVELS.find((l) => l.id === 5).boss;
  const r = rng(seed);
  const card = b.cases[Math.floor(r() * b.cases.length)];
  const rec = recommendedWP(card.product);
  const off = b.wpOffset[0] + r() * (b.wpOffset[1] - b.wpOffset[0]);
  const wp = Math.min(0.55, Math.round((rec + off) * 100) / 100);
  return { seed, card, inputs: { ...DEFAULT_INPUTS, product: card.product, wp, temp: b.badTemp, additive: 'none', method: 'vacuum', vibration: b.badVibration } };
}

// Which of the 3 hidden mistakes are still present in these inputs.
export function bossMistakes(inputs) {
  const b = LEVELS.find((l) => l.id === 5).boss;
  const out = [];
  if (Math.abs(inputs.wp - recommendedWP(inputs.product)) > b.wpTolerance) out.push('wp');
  if (inputs.temp === b.badTemp) out.push('temp');
  if (!inputs.vibration) out.push('vibration');
  return out;
}
