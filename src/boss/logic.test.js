import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TRAPS } from '../data/traps.js';
import { TOPICS } from '../data/materials/index.js';
import { SETS } from '../data/sets.js';
import { BOSSES } from '../data/bosses.js';
import { BOSS_HP, damageFor, starsFor, buildQuestions, fiftyFifty, hintFor, applyAnswer, newFight, mergeBest, loadBest, saveBest, factPool } from './logic.js';

test('every Set has a boss and a deck of questions with a valid answer', () => {
  assert.equal(BOSSES.length, SETS.length);
  for (const s of SETS) {
    const deck = buildQuestions(s.n, { traps: TRAPS, topics: TOPICS });
    assert.ok(deck.length >= 10, `set ${s.n} has ${deck.length}`);
    for (const q of deck) {
      assert.equal(q.set, s.n);
      assert.ok(q.answer >= 0 && q.answer < q.options.length);
      assert.equal(new Set(q.options).size, q.options.length, `duplicate options in ${q.q}`);
    }
  }
});

test('fact questions only use real Atlas values and skip facts under review', () => {
  const values = new Set(factPool(TOPICS).map((f) => f.value));
  const review = TOPICS.flatMap((t) => t.keyFacts.filter((f) => f.underReview).map((f) => f.label));
  for (const s of SETS) {
    for (const q of buildQuestions(s.n, { traps: TRAPS, topics: TOPICS }).filter((x) => x.kind === 'fact')) {
      q.options.forEach((o) => assert.ok(values.has(o), `invented option ${o}`));
      assert.ok(!review.some((l) => q.q.endsWith(`${l}?`)));
      // numbers face numbers, words face words
      const num = /\d/.test(q.options[q.answer]);
      q.options.forEach((o) => assert.equal(/\d/.test(o), num, `${q.q}: ${o}`));
    }
  }
});

test('combo raises damage up to a cap; stars follow hearts', () => {
  assert.equal(damageFor(1), 12);
  assert.equal(damageFor(2), 16);
  assert.equal(damageFor(4), 24);
  assert.equal(damageFor(10), 24);
  assert.deepEqual([3, 2, 1].map((n) => starsFor(n)), [3, 2, 1]);
  assert.equal(starsFor(2, false), 0);
});

test('applyAnswer: hits, hearts, shield and win/lose', () => {
  let s = newFight();
  let r = applyAnswer(s, true); assert.equal(r.state.hp, BOSS_HP - 12); assert.equal(r.state.combo, 1);
  r = applyAnswer(r.state, true); assert.equal(r.state.hp, BOSS_HP - 28);
  r = applyAnswer({ ...r.state, shield: true }, false); assert.equal(r.blocked, true); assert.equal(r.state.hearts, 3); assert.equal(r.state.combo, 0); assert.equal(r.state.shield, false);
  r = applyAnswer(r.state, false); assert.equal(r.state.hearts, 2); assert.equal(r.done, null);
  r = applyAnswer({ ...r.state, hearts: 1 }, false); assert.equal(r.done, 'lose');
  s = { ...newFight(), hp: 10 };
  r = applyAnswer(s, true); assert.equal(r.state.hp, 0); assert.equal(r.done, 'win');
});

test('50/50 hides two wrong options and never the answer; none on true/false', () => {
  const q = { options: ['a', 'b', 'c', 'd'], answer: 2 };
  for (let i = 0; i < 20; i++) { const g = fiftyFifty(q); assert.equal(g.length, 2); assert.ok(!g.includes(2)); }
  assert.deepEqual(fiftyFifty({ options: ['True', 'False'], answer: 0 }), []);
});

test('hint is a key fact of the related topic', () => {
  const q = buildQuestions(7, { traps: TRAPS, topics: TOPICS }).find((x) => x.kind === 'trap');
  const t = TOPICS.find((x) => x.id === q.atlasId);
  const hint = hintFor(q, TOPICS);
  assert.ok(t.keyFacts.some((f) => hint.startsWith(`${f.label}:`)) || hint === t.tip.en);
});

test('best stars per Set never go down and survive a save/load', () => {
  const mem = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = v; } };
  let b = mergeBest({}, 7, 2); b = mergeBest(b, 7, 1); b = mergeBest(b, 7, 0);
  assert.deepEqual(b[7], { stars: 2, wins: 2 });
  saveBest(b, mem); assert.deepEqual(loadBest(mem), b);
  assert.ok(mem.d['padarth.boss']);
});
