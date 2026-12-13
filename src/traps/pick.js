import { TRAPS } from '../data/traps.js';

export function shuffle(a) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

// MCQ options are shuffled for display (data keeps the answer first); true/false keeps its order.
function prepare(q) {
  if (q.type !== 'mcq') return q;
  const order = shuffle(q.options.map((_, i) => i));
  return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
}

export function pick(mode, { set, wrongIds = [] } = {}) {
  let pool;
  if (mode === 'set') pool = TRAPS.filter((q) => q.set === set);
  else if (mode === 'bouncer') pool = TRAPS.filter((q) => q.bouncer);
  else if (mode === 'wrong') pool = TRAPS.filter((q) => wrongIds.includes(q.id));
  else pool = TRAPS;
  const out = shuffle(pool);
  return (mode === 'quick' ? out.slice(0, 10) : mode === 'mock' ? out.slice(0, 25) : out).map(prepare);
}

export const prepareOne = prepare;
