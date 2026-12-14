// Set Boss Battles (#/boss): pick a Set, fight its boss. Boss HP bar, 3 hearts, 20 s per question,
// combo damage, three one-time power-ups (50/50, Shield, Hint). Questions reuse Traps + Atlas key facts.
// Rules live in ./logic.js (tested); this file is only the screens.
import { h } from '../ui/dom.js';
import { hinglish } from '../ui/state.js';
import { SETS } from '../data/sets.js';
import { BOSSES, bossFor } from '../data/bosses.js';
import { TRAPS } from '../data/traps.js';
import { TOPICS } from '../data/materials/index.js';
import { confetti, reducedMotion } from '../ui/confetti.js';
import { play as sfx, haptic } from '../ui/sound.js';
import { recordCase } from '../ui/gamify.js';
import { BOSS_HP, HEARTS, TIME, buildQuestions, fiftyFifty, hintFor, applyAnswer, newFight, starsFor, mergeBest, loadBest, saveBest } from './logic.js';

const KEYS = ['A', 'B', 'C', 'D'];
const heart = (on) => h('span', { class: `heart${on ? '' : ' lost'}`, 'aria-hidden': 'true' }, '\u2665');
const starRow = (n, cls = '') => h('span', { class: `bs-stars ${cls}`, 'aria-label': `${n} of 3 stars` }, [0, 1, 2].map((i) => h('span', { class: i < n ? 'on' : '' }, '\u2605')));
const setOf = (n) => SETS.find((s) => s.n === n);

// The boss portrait: the Set's cover art in a glowing frame, with CSS eyes and brows. Raster + CSS only.
function portrait(set, size = '') {
  const s = setOf(set);
  return h('div', { class: `bs-boss ${size}`, style: `--c:${s.color}`, 'aria-hidden': 'true' },
    h('img', { src: `media/covers/set${set}.webp`, alt: '', width: 640, height: 640, decoding: 'async' }),
    h('span', { class: 'bs-eyes' }, h('i'), h('i')));
}

export function renderBoss(el) {
  let tick = 0; let off = () => {}; let timers = [];
  const stop = () => { clearInterval(tick); off(); off = () => {}; timers.forEach(clearTimeout); timers = []; };
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  // ---------- Boss map ----------
  function map() {
    stop(); window.scrollTo(0, 0);
    const hi = hinglish(); const best = loadBest();
    const beaten = BOSSES.filter((b) => best[b.set]?.stars > 0).length;
    el.replaceChildren(h('section', { class: 'bs-map' },
      h('p', { class: 'eyebrow' }, hi ? 'Boss battle' : 'Boss battle'),
      h('h1', null, 'Set Boss Battles'),
      h('p', { class: 'lead' }, hi
        ? 'Har Set ka ek boss. Sahi jawab = boss ko hit, lagatar sahi = combo damage. Galat = ek dil gaya. 3 dil, 20 second har sawal.'
        : 'Every Set has a boss. A right answer hits it, answers in a row hit harder. A wrong answer costs a heart. 3 hearts, 20 seconds a question.'),
      h('div', { class: 'bs-progress' }, h('strong', null, `${beaten}/${BOSSES.length}`), h('span', { class: 'small muted' }, hi ? 'boss haare' : 'bosses defeated')),
      h('div', { class: 'bs-grid' }, BOSSES.map((b) => {
        const s = setOf(b.set); const rec = best[b.set];
        return h('button', { type: 'button', class: `bs-tile${rec?.stars ? ' down' : ''}`, style: `--c:${s.color}`, onclick: () => intro(b.set), 'aria-label': `${b.name}, Set ${b.set} ${s.name}${rec?.stars ? `, defeated, ${rec.stars} stars` : ''}` },
          portrait(b.set, 'sm'),
          h('span', { class: 'num' }, `SET ${b.set}`),
          h('strong', null, b.name),
          h('span', { class: 'small muted' }, s.name),
          rec?.stars ? h('span', { class: 'bs-tag' }, starRow(rec.stars), hi ? 'Haara diya' : 'Defeated') : h('span', { class: 'bs-tag fight' }, hi ? 'Lado' : 'Fight'));
      })),
      h('div', { class: 'hero-cta' }, h('a', { class: 'btn ghost', href: '#/blitz' }, 'Swipe Blitz'), h('a', { class: 'btn ghost', href: '#/disaster' }, 'Lab Disaster'))));
  }

  // ---------- Intro for one boss ----------
  function intro(set) {
    stop(); window.scrollTo(0, 0);
    const hi = hinglish(); const b = bossFor(set); const s = setOf(set); const rec = loadBest()[set];
    const n = buildQuestions(set, { traps: TRAPS, topics: TOPICS }).length;
    el.replaceChildren(h('section', { class: 'bs-intro card', style: `--c:${s.color}` },
      portrait(set, 'lg'),
      h('p', { class: 'eyebrow' }, `SET ${set} \u00B7 ${s.name}`),
      h('h1', null, b.name),
      h('p', { class: 'bs-taunt' }, `\u201C${hi ? b.hi : b.en}\u201D`),
      h('ul', { class: 'bs-rules' },
        h('li', null, hi ? `${n} sawal is Set ke Traps aur Atlas facts se.` : `${n} questions from this Set's Traps and Atlas facts.`),
        h('li', null, hi ? 'Har power-up ek hi baar: 50/50, Shield, Hint.' : 'Each power-up once: 50/50, Shield, Hint.'),
        h('li', null, hi ? 'Keys: A-D ya 1-4 jawab, F 50/50, S shield, H hint, Enter aage.' : 'Keys: A-D or 1-4 to answer, F 50/50, S shield, H hint, Enter next.')),
      rec?.stars ? h('p', { class: 'muted' }, hi ? 'Best: ' : 'Best: ', starRow(rec.stars)) : null,
      h('div', { class: 'hero-cta' },
        h('button', { type: 'button', class: 'btn big', onclick: () => fight(set) }, hi ? 'Ladai shuru!' : 'Start the fight'),
        h('button', { type: 'button', class: 'btn ghost', onclick: map }, hi ? 'Boss map' : 'Boss map'))));
  }

  // ---------- The fight ----------
  function fight(set) {
    stop(); window.scrollTo(0, 0);
    const hi = hinglish(); const b = bossFor(set); const s = setOf(set);
    let deck = buildQuestions(set, { traps: TRAPS, topics: TOPICS });
    let qi = 0; let st = newFight(); const used = { fifty: false, shield: false, hint: false };
    let q = null; let locked = false; let deadline = 0; const missed = [];

    const hpFill = h('span', { class: 'bs-hp-fill' });
    const hpText = h('span', { class: 'bs-hp-text' }, `${BOSS_HP}/${BOSS_HP}`);
    const miniFill = h('span');
    const mini = h('span', { class: 'bs-mini-hp', 'aria-hidden': 'true', title: 'Boss HP' }, miniFill);
    const hp = h('div', { class: 'bs-hp', role: 'progressbar', 'aria-label': `${b.name} HP`, 'aria-valuemin': '0', 'aria-valuemax': String(BOSS_HP), 'aria-valuenow': String(BOSS_HP) }, hpFill, hpText);
    const boss = portrait(set, 'md');
    const dmgPop = h('span', { class: 'bs-dmg', 'aria-hidden': 'true' });
    const hearts = h('span', { class: 'hearts', 'aria-label': `${HEARTS} hearts` });
    const combo = h('span', { class: 'bs-combo' });
    const timeFill = h('span', { class: 'bs-time-fill' });
    const timeNum = h('strong', { class: 'bs-time-num' }, String(TIME));
    const timer = h('div', { class: 'bs-time' }, h('span', { class: 'bs-time-bar' }, timeFill), timeNum);
    const qBox = h('div', { class: 'bs-q card' });
    const live = h('p', { class: 'bs-sr', 'aria-live': 'polite' });
    const pw = (k, label, sub, fn) => h('button', { type: 'button', class: `bs-pw pw-${k}`, onclick: fn, 'aria-label': `${label}: ${sub}` }, h('b', null, label), h('span', null, sub));
    const pFifty = pw('fifty', '50/50', hi ? 'do hatao' : 'drop two', () => useFifty());
    const pShield = pw('shield', 'Shield', hi ? 'ek galti maaf' : 'block one miss', () => useShield());
    const pHint = pw('hint', 'Hint', hi ? 'key fact' : 'key fact', () => useHint());

    const drawStatus = () => {
      hearts.replaceChildren(...[0, 1, 2].map((n) => heart(n < st.hearts)));
      hearts.setAttribute('aria-label', `${st.hearts} hearts`);
      const p = st.hp / BOSS_HP;
      hpFill.style.width = `${p * 100}%`; hp.classList.toggle('low', p <= 0.3);
      miniFill.style.width = `${p * 100}%`; mini.classList.toggle('low', p <= 0.3);
      hpText.textContent = `${st.hp}/${BOSS_HP}`; hp.setAttribute('aria-valuenow', String(st.hp));
      combo.textContent = st.combo > 1 ? `Combo x${st.combo}` : ''; combo.classList.toggle('hot', st.combo > 1);
      pShield.classList.toggle('armed', st.shield);
      pFifty.disabled = used.fifty || locked || !q || q.options.length < 4;
      pShield.disabled = used.shield || locked;
      pHint.disabled = used.hint || locked;
    };

    const next = () => {
      if (qi >= deck.length) { deck = buildQuestions(set, { traps: TRAPS, topics: TOPICS }); qi = 0; }
      q = deck[qi++]; locked = false;
      qBox.replaceChildren(
        h('div', { class: 'bs-q-head' }, h('span', { class: 'small set-tag' }, q.kind === 'fact' ? `Atlas \u00B7 ${q.topic}` : `Trap \u00B7 ${q.topic}`), q.underReview ? h('span', { class: 'badge review' }, 'Under review') : null),
        h('p', { class: 'bs-q-text' }, q.q),
        h('div', { class: 'opts' }, q.options.map((o, i) => h('button', { type: 'button', class: 'opt', 'data-i': String(i), onclick: () => answer(i) }, h('span', { class: 'key' }, KEYS[i]), h('span', null, o)))));
      live.textContent = q.q;
      deadline = Date.now() + TIME * 1000; drawTime(); drawStatus();
      clearInterval(tick); tick = setInterval(drawTime, 200);
    };

    function drawTime() {
      const left = Math.max(0, (deadline - Date.now()) / 1000);
      timeFill.style.width = `${(left / TIME) * 100}%`; timeNum.textContent = String(Math.ceil(left));
      timer.classList.toggle('low', left <= 5);
      if (left <= 0 && !locked) answer(-1);
    }

    function answer(i) {
      if (locked || !q) return;
      locked = true; clearInterval(tick);
      const ok = i === q.answer;
      const { state, dmg, blocked, done } = applyAnswer(st, ok);
      st = state;
      qBox.querySelectorAll('.opt').forEach((btn) => {
        const n = Number(btn.dataset.i); btn.disabled = true;
        if (n === q.answer) btn.classList.add('right'); else if (n === i) btn.classList.add('wrong');
      });
      if (ok) {
        sfx('chime', { volume: 0.4, rate: 1 + Math.min(st.combo, 4) * 0.06 }); haptic(12);
        dmgPop.textContent = `-${dmg}`; dmgPop.className = 'bs-dmg go';
        boss.classList.remove('hit'); void boss.offsetWidth; boss.classList.add('hit');
        live.textContent = `${hi ? 'Sahi' : 'Correct'}. ${b.name} -${dmg}.`;
      } else {
        missed.push(q);
        sfx('buzz', { volume: 0.4 }); haptic([25, 30, 25]);
        if (!blocked) { el.querySelector('.bs-arena')?.classList.remove('hurt'); void el.offsetWidth; el.querySelector('.bs-arena')?.classList.add('hurt'); }
        live.textContent = `${i < 0 ? (hi ? 'Time khatam' : 'Time up') : (hi ? 'Galat' : 'Wrong')}. ${blocked ? 'Shield' : ''}`;
      }
      const head = ok ? (hi ? `Sahi! -${dmg} HP` : `Hit! -${dmg} HP`)
        : blocked ? (hi ? 'Shield ne bacha liya!' : 'Shield blocked it!')
          : i < 0 ? (hi ? 'Time khatam! Ek dil gaya.' : 'Time up! You lose a heart.') : (hi ? 'Galat! Ek dil gaya.' : 'Wrong! You lose a heart.');
      const nextBtn = h('button', { type: 'button', class: 'btn big bs-next', onclick: () => (done ? end(set, done, st, missed) : next()) },
        done ? (hi ? 'Result dekho' : 'See the result') : (hi ? 'Agla sawal' : 'Next question'));
      qBox.append(h('div', { class: `why-box bs-why ${ok ? 'good' : 'bad'}` },
        h('strong', null, head),
        h('p', null, ok ? q.why : `${hi ? 'Sahi jawab' : 'Answer'}: ${q.options[q.answer]}. ${q.why}`),
        h('a', { class: 'small', href: `#/atlas/${q.atlasId}` }, hi ? 'Atlas mein padho' : 'Read the topic in Atlas')), nextBtn);
      drawStatus();
      later(() => nextBtn.focus({ preventScroll: true }), 50);
      if (!reducedMotion()) later(() => nextBtn.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 120);
    }

    function useFifty() {
      if (used.fifty || locked || q.options.length < 4) return;
      used.fifty = true;
      fiftyFifty(q).forEach((n) => { const btn = qBox.querySelector(`.opt[data-i="${n}"]`); if (btn) { btn.disabled = true; btn.classList.add('gone'); } });
      drawStatus();
    }
    function useShield() { if (used.shield || locked) return; used.shield = true; st = { ...st, shield: true }; drawStatus(); }
    function useHint() {
      if (used.hint || locked) return; used.hint = true;
      const t = hintFor(q, TOPICS, hi);
      qBox.querySelector('.opts').before(h('p', { class: 'bs-hint' }, h('b', null, 'Hint: '), t));
      live.textContent = `Hint: ${t}`; drawStatus();
    }

    const key = (e) => {
      if (e.target.closest && e.target.closest('input, textarea, select')) return;
      const k = e.key.toUpperCase();
      if (!locked) {
        const i = KEYS.indexOf(k) >= 0 ? KEYS.indexOf(k) : ['1', '2', '3', '4'].indexOf(k);
        if (i >= 0 && q && i < q.options.length) { const btn = qBox.querySelector(`.opt[data-i="${i}"]`); if (btn && !btn.disabled) { e.preventDefault(); answer(i); } return; }
        if (k === 'F') useFifty(); else if (k === 'S') useShield(); else if (k === 'H') useHint();
      } else if (k === 'ENTER' && (!document.activeElement || document.activeElement === document.body)) {
        el.querySelector('.bs-next')?.click();
      }
    };
    document.addEventListener('keydown', key); off = () => document.removeEventListener('keydown', key);

    el.replaceChildren(h('section', { class: 'bs-play', style: `--c:${s.color}` },
      h('div', { class: 'bs-top' }, h('button', { type: 'button', class: 'btn ghost', onclick: () => intro(set) }, hi ? 'Band' : 'Quit'), mini, combo, hearts),
      h('div', { class: 'bs-arena' }, boss, dmgPop,
        h('div', { class: 'bs-arena-info' }, h('span', { class: 'small' }, `SET ${set}`), h('strong', null, b.name), hp)),
      timer,
      h('div', { class: 'bs-pws' }, pFifty, pShield, pHint),
      qBox, live));
    next();
  }

  // ---------- Win / lose ----------
  function end(set, result, st, missed) {
    stop(); window.scrollTo(0, 0);
    const hi = hinglish(); const b = bossFor(set); const s = setOf(set);
    const won = result === 'win'; const stars = starsFor(st.hearts, won);
    const before = loadBest(); const prev = before[set]?.stars || 0;
    saveBest(mergeBest(before, set, stars));
    if (won) { recordCase(40 + stars * 20); confetti(); sfx('chime', { volume: 0.5 }); }
    el.replaceChildren(h('section', { class: `bs-end card ${won ? 'won' : 'lost'}`, style: `--c:${s.color}` },
      h('div', { class: 'bs-end-boss' }, portrait(set, 'lg'), h('span', { class: `stamp ${won ? 'solved' : 'fail'}` }, won ? (hi ? 'HAARA DIYA' : 'DEFEATED') : (hi ? 'BOSS JEETA' : 'BOSS WINS'))),
      h('p', { class: 'eyebrow' }, `SET ${set} \u00B7 ${s.name}`),
      h('h1', null, won ? (hi ? `${b.name} gir gaya!` : `${b.name} is down!`) : (hi ? 'Dil khatam!' : 'Out of hearts!')),
      won ? starRow(stars, 'big') : h('p', { class: 'muted' }, hi ? `Boss ka HP bacha: ${st.hp}/${BOSS_HP}` : `Boss HP left: ${st.hp}/${BOSS_HP}`),
      won && stars > prev ? h('p', { class: 'badge' }, hi ? 'Naya best!' : 'New best!') : null,
      h('p', { class: 'lead' }, hi ? `${st.right} sahi jawab.` : `${st.right} right answers.`),
      missed.length ? h('div', { class: 'why-box bs-miss' }, h('strong', null, hi ? 'Yeh dobara padho' : 'Revise these'),
        h('ul', null, missed.slice(0, 6).map((m) => h('li', null, m.q, h('br'), h('span', { class: 'small' }, `${hi ? 'Sahi' : 'Answer'}: ${m.options[m.answer]}`))))) : null,
      h('div', { class: 'hero-cta' },
        h('button', { type: 'button', class: 'btn big', onclick: () => fight(set) }, won ? (hi ? 'Phir se lado' : 'Fight again') : (hi ? 'Rematch' : 'Rematch')),
        h('button', { type: 'button', class: 'btn ghost', onclick: map }, hi ? 'Boss map' : 'Boss map'))));
  }

  map();
  return stop;
}
