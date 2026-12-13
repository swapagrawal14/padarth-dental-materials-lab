// Flashcards built from Atlas key facts. Leitner boxes 1-5 in localStorage; box N comes back after GAP[N] days.
import { TOPICS } from '../data/materials/index.js';
import { SETS } from '../data/sets.js';

const KEY = 'padarth.cards';
export const GAP = [0, 1, 2, 4, 8, 16];
export const today = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };

export const CARDS = TOPICS.flatMap((t) => t.keyFacts.map((f, i) => ({
  id: `${t.id}#${i}`, topic: t, set: SETS.find((s) => s.n === t.set),
  front: f.label, back: `${f.value}${f.unit ? ` ${f.unit}` : ''}`, review: !!f.underReview,
})));

export function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }
function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* ignore */ } }

export const isDue = (d, c) => !d[c.id] || d[c.id].due <= today();

// Due cards first (lowest box first), new cards mixed in, capped at n.
export function session(n = 15, set = 0) {
  const d = load();
  const pool = CARDS.filter((c) => (!set || c.topic.set === set) && isDue(d, c));
  const seen = pool.filter((c) => d[c.id]).sort((a, b) => d[a.id].box - d[b.id].box);
  const fresh = pool.filter((c) => !d[c.id]).sort(() => Math.random() - 0.5);
  return [...seen, ...fresh].slice(0, n);
}

export function grade(card, known) {
  const d = load(); const box = known ? Math.min(5, (d[card.id]?.box || 0) + 1) : 1;
  d[card.id] = { box, due: today() + (known ? GAP[box] : 0) };
  save(d);
  return box;
}

export function stats() {
  const d = load(); const boxes = [0, 0, 0, 0, 0, 0];
  CARDS.forEach((c) => { boxes[d[c.id]?.box || 0]++; });
  return { total: CARDS.length, due: CARDS.filter((c) => isDue(d, c)).length, mastered: boxes[4] + boxes[5], boxes };
}
