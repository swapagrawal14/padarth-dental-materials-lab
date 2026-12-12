// localStorage: only the best score per mode and the ids of questions answered wrong.
const KEY = 'padarth.traps';
export const MODES = ['quick', 'set', 'wrong', 'bouncer'];

const empty = () => ({ best: {}, wrong: [] });

export function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!d || typeof d !== 'object') return empty();
    const best = {};
    for (const m of MODES) {
      const b = d.best && d.best[m];
      if (b && Number.isFinite(b.score) && Number.isFinite(b.total) && b.total > 0) best[m] = { score: b.score, total: b.total };
    }
    return { best, wrong: Array.isArray(d.wrong) ? d.wrong.filter((x) => typeof x === 'string') : [] };
  } catch { return empty(); }
}

function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* storage blocked: skip */ } }

// results: [{ q, correct }]. mode may be 'retry' (no best score kept).
export function record(mode, results) {
  const d = load();
  const score = results.filter((r) => r.correct).length;
  if (MODES.includes(mode) && results.length) {
    const b = d.best[mode];
    if (!b || score / results.length > b.score / b.total || (score / results.length === b.score / b.total && results.length > b.total)) d.best[mode] = { score, total: results.length };
  }
  const wrong = new Set(d.wrong);
  for (const r of results) (r.correct ? wrong.delete(r.q.id) : wrong.add(r.q.id));
  d.wrong = [...wrong];
  save(d);
  return d;
}
