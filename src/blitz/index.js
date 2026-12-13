// Swipe Blitz (#/blitz): 60 seconds of true/false. Swipe right = true, left = false (or the buttons / arrow keys).
// Statements: the true/false Traps plus Atlas facts, shown either with their own value (true) or with another
// fact's value from a different label (false). Combo: every 3 in a row raises the multiplier, up to x4.
import { h } from '../ui/dom.js';
import { hinglish } from '../ui/state.js';
import { TRAPS } from '../data/traps.js';
import { CARDS } from '../cards/deck.js';
import { shuffle } from '../traps/pick.js';
import { confetti } from '../ui/confetti.js';
import { play as sfx, haptic } from '../ui/sound.js';
import { recordCase } from '../ui/gamify.js';

const KEY = 'padarth.blitz';
const TIME = 60;
const getBest = () => { try { return Number(localStorage.getItem(KEY)) || 0; } catch { return 0; } };

function deck() {
  const tf = TRAPS.filter((q) => q.type === 'truefalse').map((q) => ({ text: q.q, truth: q.answer === 0, why: q.why, tag: q.topic }));
  const facts = CARDS.filter((c) => c.back.length < 70 && !c.review);
  // False statements swap in another number from the same Set, so a "false" can never be accidentally true in words
  // (e.g. two different whiteners). Facts without a number are only ever shown as true.
  const num = (v) => /\d/.test(v);
  const made = facts.map((c) => {
    const pool = num(c.back) ? facts.filter((o) => o.topic.set === c.topic.set && num(o.back) && o.back !== c.back && o.front !== c.front) : [];
    if (!pool.length || Math.random() < 0.5) return { text: `${c.front}: ${c.back}`, truth: true, why: `${c.front}: ${c.back}`, tag: c.topic.title };
    const other = shuffle(pool)[0];
    return { text: `${c.front}: ${other.back}`, truth: false, why: `${c.front}: ${c.back}`, tag: c.topic.title };
  });
  return shuffle([...tf, ...made]);
}

export function renderBlitz(el) {
  let tick = 0; let off = () => {};
  const stop = () => { clearInterval(tick); off(); };

  function intro() {
    stop(); window.scrollTo(0, 0);
    const hi = hinglish();
    el.replaceChildren(h('section', { class: 'bz-intro card' },
      h('div', { class: 'bz-demo', 'aria-hidden': 'true' }, h('span', { class: 'bz-chip no' }, '\u2190 ', hi ? 'Galat' : 'False'), h('div', { class: 'bz-mini' }, 'K2SO4: Accelerator'), h('span', { class: 'bz-chip yes' }, hi ? 'Sahi' : 'True', ' \u2192')),
      h('p', { class: 'eyebrow' }, hi ? '60 second ka khel' : '60 second game'),
      h('h1', null, 'Swipe Blitz'),
      h('p', { class: 'lead' }, hi ? 'Statement sahi hai toh right swipe, galat hai toh left. Lagatar 3 sahi = multiplier badhega, x4 tak.' : 'Swipe right if the statement is true, left if false. Three in a row raises the multiplier, up to x4.'),
      h('p', { class: 'muted' }, `Best: ${getBest()}`),
      h('button', { type: 'button', class: 'btn big', onclick: run }, hi ? 'Shuru!' : 'Go!')));
  }

  function run() {
    stop(); window.scrollTo(0, 0);
    const hi = hinglish();
    const q = deck(); let i = 0; let left = TIME; let score = 0; let streak = 0; let mult = 1; let right = 0; const misses = [];
    const timeEl = h('strong', { class: 'bz-time' }, String(left));
    const ring = h('div', { class: 'bz-ring', style: `--p:1` }, timeEl);
    const scoreEl = h('strong', { class: 'bz-score' }, '0');
    const multEl = h('span', { class: 'bz-mult' }, 'x1');
    const stack = h('div', { class: 'bz-stack' });
    const flash = h('div', { class: 'bz-flash', 'aria-live': 'polite' });

    const cardEl = (s) => h('div', { class: 'bz-card' }, h('span', { class: 'small set-tag' }, s.tag), h('p', null, s.text), h('span', { class: 'bz-hint yes' }, hi ? 'SAHI' : 'TRUE'), h('span', { class: 'bz-hint no' }, hi ? 'GALAT' : 'FALSE'));
    const draw = () => {
      stack.replaceChildren(...[q[(i + 1) % q.length], q[i % q.length]].map((s, n) => { const c = cardEl(s); if (n === 0) c.classList.add('under'); return c; }));
      bindDrag(stack.lastChild);
    };
    const answer = (says) => {
      const s = q[i % q.length]; const top = stack.lastChild; if (!top || top.dataset.gone) return;
      top.dataset.gone = '1';
      const ok = says === s.truth;
      top.style.transition = 'transform .32s ease-in, opacity .32s'; top.style.transform = `translateX(${says ? 140 : -140}%) rotate(${says ? 24 : -24}deg)`; top.style.opacity = '0';
      if (ok) {
        right++; streak++; mult = Math.min(4, 1 + Math.floor(streak / 3)); score += 10 * mult; sfx('chime', { volume: 0.35, rate: 1 + mult * 0.08 }); haptic(10);
        flash.className = 'bz-flash good'; flash.textContent = `+${10 * mult}`;
      } else {
        streak = 0; mult = 1; misses.push(s); sfx('buzz', { volume: 0.4 }); haptic([25, 30, 25]);
        flash.className = 'bz-flash bad'; flash.textContent = s.truth ? (hi ? 'Yeh sahi tha' : 'That was true') : (hi ? `Sahi: ${s.why}` : `Correct: ${s.why}`);
        ring.classList.remove('hit'); void ring.offsetWidth; ring.classList.add('hit');
      }
      scoreEl.textContent = String(score); multEl.textContent = `x${mult}`; multEl.classList.toggle('hot', mult > 1); multEl.classList.remove('pop'); void multEl.offsetWidth; multEl.classList.add('pop');
      i++; setTimeout(draw, 200);
    };

    function bindDrag(card) {
      let x0 = 0; let dx = 0; let dragging = false;
      card.onpointerdown = (e) => { dragging = true; x0 = e.clientX; card.setPointerCapture(e.pointerId); card.style.transition = 'none'; };
      card.onpointermove = (e) => { if (!dragging) return; dx = e.clientX - x0; card.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`; card.style.setProperty('--yes', String(Math.max(0, Math.min(1, dx / 90)))); card.style.setProperty('--no', String(Math.max(0, Math.min(1, -dx / 90)))); };
      const up = () => { if (!dragging) return; dragging = false; if (Math.abs(dx) > 80) answer(dx > 0); else { card.style.transition = 'transform .25s'; card.style.transform = ''; card.style.setProperty('--yes', '0'); card.style.setProperty('--no', '0'); } dx = 0; };
      card.onpointerup = up; card.onpointercancel = up;
    }
    const key = (e) => { if (e.key === 'ArrowRight') answer(true); if (e.key === 'ArrowLeft') answer(false); };
    document.addEventListener('keydown', key); off = () => document.removeEventListener('keydown', key);

    el.replaceChildren(h('section', { class: 'bz-play' },
      h('div', { class: 'bz-top' }, h('button', { type: 'button', class: 'btn ghost', onclick: intro }, hi ? 'Band' : 'Quit'), ring, h('span', { class: 'bz-tot' }, scoreEl, multEl)),
      stack, flash,
      h('div', { class: 'bz-btns' },
        h('button', { type: 'button', class: 'btn ghost bz-no', onclick: () => answer(false), 'aria-label': 'False' }, '\u2715 ', hi ? 'Galat' : 'False'),
        h('button', { type: 'button', class: 'btn bz-yes', onclick: () => answer(true), 'aria-label': 'True' }, '\u2713 ', hi ? 'Sahi' : 'True'))));
    draw();
    tick = setInterval(() => {
      left--; timeEl.textContent = String(left); ring.style.setProperty('--p', String(left / TIME)); ring.classList.toggle('low', left <= 10);
      if (left <= 0) end(score, right, i, misses);
    }, 1000);
  }

  function end(score, right, total, misses) {
    stop(); window.scrollTo(0, 0);
    const hi = hinglish(); const prev = getBest();
    if (score > prev) { try { localStorage.setItem(KEY, String(score)); } catch { /* ignore */ } confetti(); }
    recordCase(Math.min(100, score / 3));
    el.replaceChildren(h('section', { class: 'bz-end card' },
      h('p', { class: 'eyebrow' }, hi ? 'Time up!' : 'Time up!'),
      h('h1', null, String(score)),
      score > prev ? h('p', { class: 'badge' }, hi ? 'Naya best!' : 'New best!') : h('p', { class: 'muted' }, `Best: ${prev}`),
      h('p', { class: 'lead' }, hi ? `${total} mein se ${right} sahi.` : `${right} right out of ${total}.`),
      misses.length ? h('div', { class: 'why-box bz-miss' }, h('strong', null, hi ? 'Yeh galat hue' : 'You missed these'), h('ul', null, misses.slice(0, 8).map((m) => h('li', null, m.text, h('br'), h('span', { class: 'small' }, m.truth ? (hi ? 'Yeh sahi tha.' : 'This was true.') : `${hi ? 'Sahi' : 'Correct'}: ${m.why}`))))) : null,
      h('div', { class: 'hero-cta' }, h('button', { type: 'button', class: 'btn big', onclick: run }, hi ? 'Phir se' : 'Again'), h('a', { class: 'btn ghost', href: '#/disaster' }, 'Lab Disaster'))));
  }

  intro();
  return stop;
}
