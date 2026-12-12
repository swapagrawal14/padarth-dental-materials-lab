// Stars per level and the last level 1 die, in localStorage (try/catch like src/ui/state.js).
const KEY = 'padarth.lab.gypsum.stars';
const L1 = 'padarth.lab.gypsum.l1';

export function getStars() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '{}');
    return v && typeof v === 'object' ? v : {};
  } catch { return {}; }
}

// Keeps the best stars per level. Returns the stored value.
export function saveStars(level, stars) {
  const all = getStars();
  const best = Math.max(Number(all[level]) || 0, stars);
  all[level] = best;
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* storage blocked */ }
  return best;
}

export const totalStars = () => Object.values(getStars()).reduce((s, v) => s + (Number(v) || 0), 0);

export function saveL1(inputs) { try { localStorage.setItem(L1, JSON.stringify(inputs)); } catch { /* ignore */ } }
export function loadL1() {
  try { const v = JSON.parse(localStorage.getItem(L1) || 'null'); return v && typeof v === 'object' ? v : null; } catch { return null; }
}
