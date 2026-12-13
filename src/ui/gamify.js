// XP, levels, daily streak and achievements. localStorage only (padarth.xp and padarth.gamify).
// Nothing here changes questions, scoring or the lab model: callers only report what already happened.
import { XP, LEVELS, ACHIEVEMENTS } from '../data/gamification.js';
import { getStars } from '../labs/gypsum/progress.js';

const XP_KEY = 'padarth.xp';
const KEY = 'padarth.gamify';
const empty = () => ({ streak: { n: 0, last: '' }, ach: {}, run: 0, sets: [] });

const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } };

function load() {
  const d = read(KEY);
  const base = empty();
  if (!d || typeof d !== 'object') return base;
  const st = d.streak && Number.isFinite(d.streak.n) && typeof d.streak.last === 'string' ? { n: Math.max(0, d.streak.n | 0), last: d.streak.last } : base.streak;
  const known = new Set(ACHIEVEMENTS.map((a) => a.id));
  const ach = {};
  if (d.ach && typeof d.ach === 'object') for (const k of Object.keys(d.ach)) if (known.has(k)) ach[k] = Number(d.ach[k]) || 1;
  return { streak: st, ach, run: Math.max(0, Number(d.run) | 0), sets: Array.isArray(d.sets) ? d.sets.filter((n) => Number.isInteger(n) && n >= 1 && n <= 10) : [] };
}

const loadXP = () => { const v = Number(read(XP_KEY)); return Number.isFinite(v) && v > 0 ? Math.floor(v) : 0; };

const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); };

export const levelIndex = (xp) => { let i = 0; LEVELS.forEach((l, k) => { if (xp >= l.xp) i = k; }); return i; };

// Snapshot for the UI. A streak that was not continued yesterday or today shows as 0.
export function snapshot() {
  const d = load(), xp = loadXP();
  const i = levelIndex(xp);
  const cur = LEVELS[i], nxt = LEVELS[i + 1] || null;
  const live = d.streak.last === dayKey() || d.streak.last === yesterday();
  return {
    xp, level: i + 1, name: cur, next: nxt,
    into: xp - cur.xp, span: nxt ? nxt.xp - cur.xp : 1, frac: nxt ? (xp - cur.xp) / (nxt.xp - cur.xp) : 1,
    streak: live ? d.streak.n : 0, ach: d.ach,
  };
}

const emit = (type, detail = {}) => document.dispatchEvent(new CustomEvent('padarth-gamify', { detail: { type, ...detail } }));

function touchStreak(d) {
  const today = dayKey();
  if (d.streak.last === today) return;
  d.streak = { n: d.streak.last === yesterday() ? d.streak.n + 1 : 1, last: today };
}

function unlock(d, id, got) {
  if (d.ach[id]) return;
  d.ach[id] = Date.now();
  got.push(id);
}

function checks(d, ctx, got) {
  if (ctx.correct) unlock(d, 'first-answer', got);
  if (d.run >= 10) unlock(d, 'bouncers-10', got);
  if (d.sets.length >= 10) unlock(d, 'all-sets', got);
  if (d.streak.n >= 3) unlock(d, 'streak-3', got);
  if (d.streak.n >= 7) unlock(d, 'streak-7', got);
  if (ctx.perfectQuick) unlock(d, 'quick-perfect', got);
  if (ctx.lab) {
    const { level, stars, pass } = ctx.lab;
    if (stars === 3) unlock(d, 'perfect-die', got);
    if (level === 2 && stars === 3) unlock(d, 'ulta-rule', got);
    if (level === 5 && pass) unlock(d, 'boss', got);
    const best = getStars();
    if ([1, 2, 3, 4, 5].every((n) => (Number(best[n]) || 0) >= 1)) unlock(d, 'lab-grad', got);
  }
}

// Adds XP, updates the streak, checks achievements and tells the UI. Returns { gained, leveled, got }.
function award(amount, ctx, mutate) {
  const d = load();
  const before = levelIndex(loadXP());
  mutate && mutate(d);
  touchStreak(d);
  const got = [];
  checks(d, ctx, got);
  const xp = loadXP() + amount;
  write(XP_KEY, xp);
  write(KEY, d);
  const leveled = levelIndex(xp) > before ? levelIndex(xp) : -1;
  emit('update', { gained: amount, leveled, got });
  return { gained: amount, leveled, got };
}

// Called once per answered Trap. q only supplies the Set number and the bouncer flag.
// Retry-mode answers (practice: true) keep the streak and achievements but pay no XP, so replays cannot farm levels.
export function recordAnswer(q, correct, { practice = false } = {}) {
  return award(correct && !practice ? (q.bouncer ? XP.bouncer : XP.correct) : 0, { correct }, (d) => {
    if (q.bouncer) d.run = correct ? d.run + 1 : 0;
    if (correct && !d.sets.includes(q.set)) d.sets.push(q.set);
  });
}

// Called when a Lab Disaster case is solved. Points 10-100 become 5-20 XP.
export function recordCase(points) {
  return award(Math.round(5 + (Math.max(0, Math.min(100, points)) / 100) * 15), {});
}

// Called when a Quick 10 round ends.
export function recordRound(mode, score, total) {
  const perfect = mode === 'quick' && total === 10 && score === 10;
  if (!perfect) return { gained: 0, leveled: -1, got: [] };
  return award(XP.perfectQuick, { perfectQuick: true });
}

// Called when a lab level is finished. prevBest is the best stars before this run. XP only for new stars.
export function recordLab(level, stars, pass, prevBest) {
  const fresh = pass ? Math.max(0, stars - (prevBest || 0)) : 0;
  return award(fresh * XP.labStar, { lab: { level, stars: pass ? stars : 0, pass } });
}

export const resetGamify = () => { try { localStorage.removeItem(XP_KEY); localStorage.removeItem(KEY); } catch { /* ignore */ } emit('update'); };
