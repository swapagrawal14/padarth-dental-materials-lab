import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simulate, starsFor, mixState, scoreResult, scoreUlta, bossCase, bossMistakes, recommendedWP } from './model.js';
import { PRODUCTS, TEMPS, ADDITIVES, LEVELS, MIXING } from '../../data/labs/gypsum.js';

const good = { product: 'diestone', wp: 0.22, temp: 20, additive: 'none', method: 'vacuum', time: 60, vibration: true };

test('Ulta Rule: more W/P is weaker with more expansion', () => {
  let prev = simulate({ ...good, wp: 0.2 });
  for (const wp of [0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55]) {
    const r = simulate({ ...good, wp });
    assert.ok(r.strength < prev.strength, `strength at ${wp}`);
    assert.ok(r.expansion > prev.expansion, `expansion at ${wp}`);
    prev = r;
  }
});

test('Type IV at 0.22 beats 0.35 and passes level 1', () => {
  const a = simulate(good), b = simulate({ ...good, wp: 0.35 });
  assert.ok(a.strength > b.strength && a.expansion < b.expansion);
  assert.ok(scoreResult(a, LEVELS[0].targets).pass);
  assert.ok(!scoreResult(b, LEVELS[0].targets).pass);
});

test('recommended W/P per product', () => {
  assert.equal(recommendedWP('plaster'), 0.45);
  assert.equal(recommendedWP('diestone'), 0.22);
  assert.ok(recommendedWP('stone') > 0.22 && recommendedWP('stone') < 0.45);
});

test('accelerators shorten, borax and saliva lengthen setting', () => {
  const base = simulate({ ...good, product: 'plaster', wp: 0.45 }).settingTime;
  for (const id of ['k2so4', 'slurry', 'tap']) assert.ok(simulate({ ...good, product: 'plaster', wp: 0.45, additive: id }).settingTime < base, id);
  for (const id of ['borax', 'saliva']) assert.ok(simulate({ ...good, product: 'plaster', wp: 0.45, additive: id }).settingTime > base, id);
});

test('100 C gives no set', () => {
  const r = simulate({ ...good, temp: 100 });
  assert.equal(r.noSet, true);
  assert.equal(r.settingTime, null);
  assert.equal(r.strength, 0);
  assert.equal(scoreResult(r, LEVELS[0].targets).pass, false);
});

test('vacuum and vibration lower porosity', () => {
  const hand = simulate({ ...good, method: 'hand', vibration: false });
  const vac = simulate(good);
  assert.ok(vac.porosity < hand.porosity);
  assert.ok(simulate({ ...good, vibration: false }).porosity > vac.porosity);
  assert.ok(simulate({ ...good, method: 'hand' }).porosity > vac.porosity);
  assert.equal(simulate({ ...good, vibration: false }).surface, 'rough');
});

test('saliva gives a chalky surface until rinsed', () => {
  const dirty = simulate({ ...good, additive: 'saliva' });
  assert.equal(dirty.surface, 'chalky');
  assert.ok(dirty.flags.includes('chalky'));
  assert.ok(dirty.strength < simulate(good).strength);
  const fixed = simulate({ ...good, additive: 'saliva', rinsed: true, disinfected: true });
  assert.equal(fixed.surface, 'smooth');
  assert.ok(scoreResult(fixed, LEVELS[3].targets).pass);
  assert.ok(!scoreResult(dirty, LEVELS[3].targets).pass);
});

test('level 2 extra water is weaker than level 1', () => {
  const l2 = LEVELS[1];
  const weak = simulate({ ...l2.start, wp: l2.start.wp + l2.extraWater });
  assert.ok(weak.strength < simulate(LEVELS[0].start.product ? good : good).strength);
  assert.ok(scoreUlta(l2, weak, true).pass);
  assert.equal(scoreUlta(l2, weak, true).score, 100);
  assert.equal(scoreUlta(l2, simulate(l2.start), true).pass, false);
});

test('level 3 stages: accelerator for hurry, borax for slow', () => {
  const [hurry, slow] = LEVELS[2].stages;
  const p = { ...LEVELS[2].start };
  assert.ok(!scoreResult(simulate(p), hurry.targets).pass);
  assert.ok(scoreResult(simulate({ ...p, additive: 'k2so4' }), hurry.targets).pass);
  assert.ok(scoreResult(simulate({ ...p, additive: 'borax' }), slow.targets).pass);
  assert.ok(!scoreResult(simulate({ ...p, additive: 'k2so4' }), slow.targets).pass);
});

test('boss case has three mistakes that can all be fixed', () => {
  for (const seed of [1, 2, 3, 42, 999]) {
    const c = bossCase(seed);
    assert.deepEqual(bossMistakes(c.inputs).sort(), ['temp', 'vibration', 'wp']);
    assert.equal(simulate(c.inputs).noSet, true);
    const fixed = { ...c.inputs, wp: recommendedWP(c.inputs.product), temp: 20, vibration: true };
    assert.deepEqual(bossMistakes(fixed), []);
    assert.ok(scoreResult(simulate(fixed), LEVELS[4].targets).pass);
  }
  assert.deepEqual(bossCase(7), bossCase(7));
});

test('star thresholds 60, 80, 95', () => {
  assert.deepEqual([59, 60, 79, 80, 94, 95, 100].map(starsFor), [0, 1, 1, 2, 2, 3, 3]);
});

test('mixState: thin and glossy, then matte and thick, warm while setting', () => {
  const r = simulate({ ...good, product: 'plaster', wp: 0.45 });
  const t0 = mixState(0, r), tSet = mixState(r.settingTime, r), mid = mixState(r.settingTime * 1.25, r);
  assert.ok(t0.gloss > 0.5 && tSet.gloss === 0);
  assert.ok(tSet.consistency === 1 && t0.consistency < 0.5);
  assert.ok(mid.heat > t0.heat);
  assert.ok(mixState(0, simulate({ ...good, wp: 0.22 })).consistency > t0.consistency);
  const boil = simulate({ ...good, temp: 100 });
  assert.equal(mixState(60, boil).heat, 0);
  assert.ok(mixState(60, boil).gloss > 0);
});

test('every data entry has a source and reviewed:false', () => {
  const entries = [...PRODUCTS, ...TEMPS, ...ADDITIVES, ...MIXING.methods, MIXING.time, MIXING.vibration, MIXING.basePorosity, ...LEVELS];
  for (const e of entries) {
    assert.ok(typeof e.source === 'string' && e.source.length > 0, JSON.stringify(e.id));
    assert.equal(e.reviewed, false);
  }
});
