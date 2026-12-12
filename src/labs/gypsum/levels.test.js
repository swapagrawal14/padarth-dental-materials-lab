import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildLevel, gradeStage, evaluate, qualityScore, idealFor, LEVEL_COUNT } from './levels.js';
import { simulate, bossMistakes, recommendedWP } from './model.js';

const play = (lv, si, patch, ctx) => {
  const st = lv.stages[si];
  const result = simulate({ ...st.inputs, ...patch });
  return { stage: st, result, grade: gradeStage(lv, st, result, ctx) };
};

test('five levels build, each with at least one graded stage', () => {
  assert.equal(LEVEL_COUNT, 5);
  for (let n = 1; n <= 5; n++) {
    const lv = buildLevel(n, 7);
    assert.ok(lv.stages.some((s) => s.graded), `level ${n}`);
  }
  assert.equal(buildLevel(6), null);
});

test('boss seeding is repeatable and yields 3 distinct mistakes', () => {
  for (const seed of [1, 2, 3, 42, 12345, 999999]) {
    const a = buildLevel(5, seed), b = buildLevel(5, seed);
    assert.deepEqual(a.stages[0].inputs, b.stages[0].inputs);
    const m = bossMistakes(a.stages[0].inputs);
    assert.deepEqual(m, ['wp', 'temp', 'vibration']);
    assert.equal(new Set(m).size, 3);
  }
  const products = new Set(Array.from({ length: 40 }, (_, i) => buildLevel(5, i + 1).boss.card.product));
  assert.ok(products.size >= 2, 'different seeds give different cases');
});

test('level 1 passes only at the right W/P with low bubbles', () => {
  const lv = buildLevel(1);
  assert.equal(evaluate(lv, [play(lv, 0, {})]).pass, false);
  const good = play(lv, 0, { wp: 0.22, method: 'vacuum', vibration: true });
  const out = evaluate(lv, [good]);
  assert.equal(out.pass, true);
  assert.equal(out.stars, 3);
  assert.equal(evaluate(lv, [play(lv, 0, { wp: 0.32, method: 'vacuum', vibration: true })]).pass, false);
});

test('level 2 needs extra water; the prediction adds stars', () => {
  const lv = buildLevel(2);
  assert.equal(evaluate(lv, [play(lv, 0, {})]).pass, false);
  const wet = play(lv, 0, { wp: 0.35 }, { predictionCorrect: false });
  assert.equal(evaluate(lv, [wet]).pass, true);
  assert.ok(wet.result.strength < idealFor('diestone').strength);
  const right = play(lv, 0, { wp: 0.35 }, { predictionCorrect: true });
  assert.ok(evaluate(lv, [right]).stars > evaluate(lv, [wet]).stars);
});

test('level 3 needs an accelerator, then borax', () => {
  const lv = buildLevel(3);
  assert.equal(play(lv, 0, { additive: 'none' }).grade.pass, false);
  assert.equal(play(lv, 0, { additive: 'k2so4' }).grade.pass, true);
  assert.equal(play(lv, 1, { additive: 'saliva' }).grade.pass, false, 'saliva slows but is not the borax answer');
  const runs = [play(lv, 0, { additive: 'k2so4' }), play(lv, 1, { additive: 'borax' })];
  assert.equal(evaluate(lv, runs).pass, true);
});

test('level 4: chalky as poured, passes after rinse and disinfect', () => {
  const lv = buildLevel(4);
  const see = play(lv, 0, {});
  assert.equal(see.result.surface, 'chalky');
  assert.equal(see.stage.graded, false);
  assert.equal(evaluate(lv, [see, play(lv, 1, { rinsed: true })]).pass, false);
  assert.equal(evaluate(lv, [see, play(lv, 1, { rinsed: true, disinfected: true })]).pass, true);
});

test('level 5 passes only when all three mistakes are fixed', () => {
  const lv = buildLevel(5, 12345);
  const p = lv.stages[0].inputs.product;
  const fixes = { wp: { wp: recommendedWP(p) }, temp: { temp: 20 }, vibration: { vibration: true } };
  assert.equal(evaluate(lv, [play(lv, 0, { ...fixes.wp, ...fixes.temp })]).pass, false);
  assert.equal(evaluate(lv, [play(lv, 0, { ...fixes.wp, ...fixes.vibration })]).pass, false);
  assert.equal(evaluate(lv, [play(lv, 0, { ...fixes.temp, ...fixes.vibration })]).pass, false);
  const out = evaluate(lv, [play(lv, 0, { ...fixes.wp, ...fixes.temp, ...fixes.vibration })]);
  assert.equal(out.pass, true);
  assert.deepEqual(out.mistakes, []);
});

test('quality score is 100 for the ideal mix and lower for a worse one', () => {
  assert.equal(qualityScore(idealFor('diestone')), 100);
  assert.ok(qualityScore(simulate({ product: 'diestone', wp: 0.26, method: 'hand', vibration: true })) < 100);
});
