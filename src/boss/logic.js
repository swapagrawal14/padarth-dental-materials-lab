// Pure rules for Set Boss Battles (no DOM), so they can be tested with node --test.
// Questions: the Set's Traps plus Atlas key facts as "which value fits this label?" MCQs.
// Fact distractors are values of other facts with an unrelated label (never a new fact); numbers only face numbers.
export const BOSS_HP = 100;
export const HEARTS = 3;
export const TIME = 20; // seconds per question
export const BASE_DMG = 12;
export const KEY = 'padarth.boss';

// combo = correct answers in a row including this one. Each extra link adds 4, up to +12.
export const damageFor = (combo) => BASE_DMG + Math.min(12, Math.max(0, combo - 1) * 4);
// Stars on a win follow hearts left (3 hearts = 3 stars). A loss is 0.
export const starsFor = (hearts, won = true) => (won ? Math.max(1, Math.min(3, hearts)) : 0);

export function shuffle(a, rand = Math.random) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

const STOP = new Set(['with', 'from', 'the', 'and', 'for', 'more', 'less', 'used', 'type']);
// Element symbols used as labels ("Cr role") count as the element's name; words compare on a 5-letter stem.
const ALIAS = { cr: 'chromium', ni: 'nickel', ti: 'titanium', pd: 'palladium', co: 'cobalt' };
const words = (s) => String(s).toLowerCase().split(/[^a-z0-9]+/).map((w) => ALIAS[w] || w)
  .filter((w) => w.length >= 4 && !STOP.has(w)).map((w) => w.slice(0, 5));
const shares = (a, b) => { const A = new Set(words(a)); return words(b).some((w) => A.has(w)); };
const hasNum = (v) => /\d/.test(v);
const factValue = (f) => `${f.value}${f.unit ? ` ${f.unit}` : ''}`;

// Every reviewed-or-not key fact that is not flagged underReview, with its topic.
export function factPool(topics) {
  return topics.flatMap((t) => t.keyFacts.filter((f) => !f.underReview).map((f) => ({ topic: t, label: f.label, value: factValue(f) })));
}

// Build an MCQ from one Atlas fact, or null when three clean distractors cannot be found.
export function factQuestion(fact, pool, rand = Math.random) {
  const ok = (o) => o.value !== fact.value && o.label !== fact.label && hasNum(o.value) === hasNum(fact.value)
    && !shares(o.label, fact.label) && !shares(o.value, fact.value) && !shares(o.label, fact.value) && !shares(o.value, fact.label);
  const same = shuffle(pool.filter((o) => o.topic.set === fact.topic.set && ok(o)), rand);
  const other = shuffle(pool.filter((o) => o.topic.set !== fact.topic.set && ok(o)), rand);
  const picks = [];
  for (const o of [...same, ...other]) { if (!picks.includes(o.value)) picks.push(o.value); if (picks.length === 3) break; }
  if (picks.length < 3) return null;
  const opts = shuffle([fact.value, ...picks], rand);
  return {
    id: `f:${fact.topic.id}:${fact.label}`, kind: 'fact', set: fact.topic.set, atlasId: fact.topic.id, topic: fact.topic.title,
    q: `${fact.topic.title}: ${fact.label}?`, options: opts, answer: opts.indexOf(fact.value),
    why: `${fact.label}: ${fact.value}`, underReview: false,
  };
}

// Trap MCQs get shuffled options; true/false keeps True, False order.
export function trapQuestion(t, rand = Math.random) {
  let { options, answer } = t;
  if (t.type === 'mcq') { const order = shuffle(options.map((_, i) => i), rand); options = order.map((i) => t.options[i]); answer = order.indexOf(t.answer); }
  return { id: t.id, kind: 'trap', set: t.set, atlasId: t.atlasId, topic: t.topic, q: t.q, options, answer, why: t.why, underReview: !!t.underReview };
}

export function buildQuestions(set, { traps, topics, rand = Math.random }) {
  const pool = factPool(topics);
  const fromTraps = traps.filter((t) => t.set === set).map((t) => trapQuestion(t, rand));
  const fromFacts = pool.filter((f) => f.topic.set === set).map((f) => factQuestion(f, pool, rand)).filter(Boolean);
  return shuffle([...fromTraps, ...fromFacts], rand);
}

// 50/50: indexes of two wrong options to hide. Only for questions with 4 or more options.
export function fiftyFifty(q, rand = Math.random) {
  if (q.options.length < 4) return [];
  return shuffle(q.options.map((_, i) => i).filter((i) => i !== q.answer), rand).slice(0, 2);
}

// Hint: for a Trap, the key fact of its Atlas topic that shares most words with the question and answer.
// For a fact question the fact is the answer, so the hint is the topic's mnemonic instead.
export function hintFor(q, topics, hi = false) {
  const t = topics.find((x) => x.id === q.atlasId);
  if (!t) return '';
  if (q.kind === 'fact') return (hi ? t.tip.hi : t.tip.en) || '';
  const facts = t.keyFacts.filter((f) => !f.underReview);
  if (!facts.length) return (hi ? t.tip.hi : t.tip.en) || '';
  const target = new Set(words(`${q.q} ${q.options[q.answer]}`));
  const score = (f) => words(`${f.label} ${f.value}`).filter((w) => target.has(w)).length;
  const best = facts.reduce((a, f) => (score(f) > score(a) ? f : a), facts[0]);
  return `${best.label}: ${factValue(best)}`;
}

// One answer applied to a fight state. Returns a new state plus what happened.
export function applyAnswer(s, correct) {
  if (correct) {
    const combo = s.combo + 1; const dmg = damageFor(combo);
    const hp = Math.max(0, s.hp - dmg);
    return { state: { ...s, combo, hp, right: s.right + 1 }, dmg, blocked: false, done: hp === 0 ? 'win' : null };
  }
  if (s.shield) return { state: { ...s, combo: 0, shield: false }, dmg: 0, blocked: true, done: null };
  const hearts = s.hearts - 1;
  return { state: { ...s, combo: 0, hearts }, dmg: 0, blocked: false, done: hearts <= 0 ? 'lose' : null };
}

export const newFight = () => ({ hp: BOSS_HP, hearts: HEARTS, combo: 0, right: 0, shield: false });

// Saved best: { [set]: { stars, wins } }. Stars never go down.
export function mergeBest(best, set, stars) {
  const cur = best[set] || { stars: 0, wins: 0 };
  return { ...best, [set]: { stars: Math.max(cur.stars, stars), wins: cur.wins + (stars > 0 ? 1 : 0) } };
}
export function loadBest(store = globalThis.localStorage) { try { return JSON.parse(store.getItem(KEY)) || {}; } catch { return {}; } }
export function saveBest(best, store = globalThis.localStorage) { try { store.setItem(KEY, JSON.stringify(best)); } catch { /* ignore */ } }
