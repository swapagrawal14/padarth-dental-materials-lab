// localStorage: only the best score per mode and the ids of questions answered wrong.
import { TRAPS } from '../data/traps.js';

const KEY = 'padarth.traps';
export const MODES = ['quick', 'set', 'wrong', 'bouncer', 'mock'];

const KNOWN = new Set(TRAPS.map((q) => q.id)); // stored ids that no longer exist are dropped
const empty = () => ({ best: { set: {} }, wrong: [] });

export function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!d || typeof d !== 'object') return empty();
    const best = {};
    const ok = (b) => b && typeof b === 'object' && Number.isFinite(b.score) && Number.isFinite(b.total) && b.total > 0 && b.score >= 0 && b.score <= b.total;
    for (const m of MODES) {
      const b = d.best && d.best[m];
      if (m === 'set') {
        // Per-Set bests: { "<set>": {score,total} }. The old single {score,total} shape is ignored (it mixed Sets).
        const sets = {};
        if (b && typeof b === 'object' && !('score' in b)) for (const k of Object.keys(b)) if (ok(b[k])) sets[k] = { score: b[k].score, total: b[k].total };
        best.set = sets;
      } else if (ok(b)) best[m] = { score: b.score, total: b.total };
    }
    return { best, wrong: Array.isArray(d.wrong) ? d.wrong.filter((x) => KNOWN.has(x)) : [] };
  } catch { return empty(); }
}

function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* storage blocked: skip */ } }

// results: [{ q, correct }]. mode may be 'retry' (no best score kept).
export function record(mode, results, set) {
  const d = load();
  const score = results.filter((r) => r.correct).length;
  const total = mode === 'mock' ? Math.max(25, results.length) : results.length; // unanswered mock questions count as wrong
  if (MODES.includes(mode) && results.length && (mode !== 'set' || Number.isInteger(set))) {
    const slot = mode === 'set' ? d.best.set : d.best;
    const key = mode === 'set' ? String(set) : mode;
    const b = slot[key];
    if (!b || score / total > b.score / b.total || (score / total === b.score / b.total && total > b.total)) slot[key] = { score, total };
  }
  const wrong = new Set(d.wrong);
  for (const r of results) (r.correct ? wrong.delete(r.q.id) : wrong.add(r.q.id));
  d.wrong = [...wrong];
  save(d);
  return d;
}
