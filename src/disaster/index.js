// Lab Disaster (#/disaster): a detective game. A failed lab case arrives; open clues, catch the culprit, pick the fix.
// 5 cases a run, 3 lives, 100 points a case. Clue 1 is free, more clues cost 15. Wrong culprit: -25 and a life. Wrong fix: -20.
import { h } from '../ui/dom.js';
import { hinglish } from '../ui/state.js';
import { CASES, RANKS } from '../data/disasters.js';
import { shuffle } from '../traps/pick.js';
import { confetti } from '../ui/confetti.js';
import { play as sfx, haptic } from '../ui/sound.js';
import { recordCase } from '../ui/gamify.js';

const KEY = 'padarth.disaster';
const RUN = 5;
const best = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { best: 0, solved: [] }; } catch { return { best: 0, solved: [] }; } };
const saveBest = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* ignore */ } };
const rankOf = (s) => RANKS.reduce((r, x) => (s >= x.min ? x : r), RANKS[0]);
const heart = (on) => h('span', { class: `heart${on ? '' : ' lost'}`, 'aria-hidden': 'true' }, '\u2665');

export function renderDisaster(el) {
  let timers = [];
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  const clear = () => { timers.forEach(clearTimeout); timers = []; };

  function intro() {
    clear(); window.scrollTo(0, 0);
    const hi = hinglish(); const d = best();
    el.replaceChildren(h('section', { class: 'dz-intro' },
      h('div', { class: 'dz-hero' },
        h('img', { src: 'media/topics/casting-defects.webp', alt: '', width: 720, height: 402, decoding: 'async' }),
        h('span', { class: 'stamp' }, 'CASE FILES')),
      h('p', { class: 'eyebrow' }, hi ? 'Detective game' : 'Detective game'),
      h('h1', null, 'Lab Disaster'),
      h('p', { class: 'lead' }, hi ? 'Lab se kuch galat aaya hai. Clues kholo, culprit pakdo, fix batao. 5 cases, 3 lives.' : 'Something came back wrong from the lab. Open the clues, catch the culprit, name the fix. 5 cases, 3 lives.'),
      h('ul', { class: 'dz-rules' },
        h('li', null, hi ? 'Pehla clue free, baaki har clue -15' : 'First clue free, each extra clue -15'),
        h('li', null, hi ? 'Galat culprit: -25 aur ek life gayi' : 'Wrong culprit: -25 and a life'),
        h('li', null, hi ? 'Galat fix: -20' : 'Wrong fix: -20')),
      h('div', { class: 'card-stats' },
        h('div', { class: 'readout-item' }, h('span', { class: 'small muted' }, hi ? 'Best score' : 'Best score'), h('strong', null, `${d.best}/${RUN * 100}`)),
        h('div', { class: 'readout-item' }, h('span', { class: 'small muted' }, hi ? 'Cases solved' : 'Cases solved'), h('strong', null, `${d.solved.length}/${CASES.length}`)),
        h('div', { class: 'readout-item' }, h('span', { class: 'small muted' }, 'Rank'), h('strong', null, rankOf(d.best)[hi ? 'hi' : 'en']))),
      h('div', { class: 'hero-cta' }, h('button', { type: 'button', class: 'btn big', onclick: start }, hi ? 'Case kholo' : 'Open the first case'))));
  }

  function start() {
    // Unsolved cases first so a new player sees fresh ones.
    const d = best();
    const fresh = shuffle(CASES.filter((x) => !d.solved.includes(x.id)));
    const old = shuffle(CASES.filter((x) => d.solved.includes(x.id)));
    const run = { cases: [...fresh, ...old].slice(0, RUN), i: 0, lives: 3, score: 0, solved: [] };
    showCase(run);
  }

  function showCase(run) {
    clear(); window.scrollTo(0, 0);
    const hi = hinglish();
    const k = run.cases[run.i];
    const suspects = shuffle(k.suspects.map((t, n) => ({ t, ok: n === 0 })));
    const fixes = shuffle(k.fixes.map((t, n) => ({ t, ok: n === 0 })));
    let pts = 100; let opened = 1; let stage = 'culprit';

    const scoreEl = h('strong', { class: 'dz-score' }, String(run.score));
    const ptsEl = h('span', { class: 'dz-pts' }, '+100');
    const hearts = h('span', { class: 'hearts', 'aria-label': `${run.lives} lives` }, [0, 1, 2].map((n) => heart(n < run.lives)));
    const setPts = (v) => { pts = Math.max(10, v); ptsEl.textContent = `+${pts}`; ptsEl.classList.remove('hit'); void ptsEl.offsetWidth; ptsEl.classList.add('hit'); };

    const story = h('p', { class: 'dz-story' });
    const clueEls = k.clues.map((t, n) => {
      const b = h('button', { type: 'button', class: `clue${n < opened ? ' open' : ''}`, 'aria-label': n < opened ? t : `Open clue ${n + 1}, costs 15` },
        h('span', { class: 'clue-face back' }, h('b', null, `?`), h('span', null, hi ? `Clue ${n + 1} · -15` : `Clue ${n + 1} · -15`)),
        h('span', { class: 'clue-face front' }, h('i', null, `Clue ${n + 1}`), t));
      b.onclick = () => { if (b.classList.contains('open') || stage === 'done') return; b.classList.add('open'); b.setAttribute('aria-label', t); opened++; setPts(pts - 15); sfx('scrape', { volume: 0.4 }); };
      return b;
    });

    const ask = h('div', { class: 'dz-ask' });
    const askCulprit = () => {
      ask.replaceChildren(h('h2', null, hi ? 'Culprit kaun hai?' : 'Who is the culprit?'),
        h('div', { class: 'opts' }, suspects.map((s) => {
          const b = h('button', { type: 'button', class: 'opt' }, s.t);
          b.onclick = () => {
            if (b.disabled) return;
            if (s.ok) { b.classList.add('right'); sfx('chime'); haptic(15); stage = 'fix'; later(askFix, 650); ask.querySelectorAll('.opt').forEach((x) => { x.disabled = true; }); }
            else {
              b.classList.add('wrong'); b.disabled = true; sfx('buzz', { volume: 0.5 }); haptic([30, 40, 30]); setPts(pts - 25);
              run.lives--; hearts.replaceChildren(...[0, 1, 2].map((n) => heart(n < run.lives))); hearts.classList.add('hit'); later(() => hearts.classList.remove('hit'), 500);
              el.querySelector('.dz-file')?.classList.add('shake'); later(() => el.querySelector('.dz-file')?.classList.remove('shake'), 500);
              if (run.lives <= 0) later(() => over(run), 700);
            }
          };
          return b;
        })));
    };
    const askFix = () => {
      ask.replaceChildren(h('h2', null, hi ? 'Pakda! Ab fix kya hai?' : 'Caught! Now, what is the fix?'),
        h('div', { class: 'opts' }, fixes.map((f) => {
          const b = h('button', { type: 'button', class: 'opt' }, f.t);
          b.onclick = () => {
            if (b.disabled) return;
            if (f.ok) { b.classList.add('right'); ask.querySelectorAll('.opt').forEach((x) => { x.disabled = true; }); solved(); }
            else { b.classList.add('wrong'); b.disabled = true; sfx('buzz', { volume: 0.5 }); haptic([30, 40, 30]); setPts(pts - 20); }
          };
          return b;
        })));
      ask.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    const solved = () => {
      stage = 'done';
      run.score += pts; run.solved.push(k.id);
      recordCase(pts);
      sfx('chime', { rate: 1.25 }); haptic([20, 30, 20]);
      clueEls.forEach((b) => b.classList.add('open'));
      el.querySelector('.dz-file').append(h('span', { class: 'stamp solved' }, 'SOLVED'));
      const last = run.i + 1 >= run.cases.length;
      // count up the score
      const from = run.score - pts; const t0 = performance.now();
      const step = (t) => { const p = Math.min(1, (t - t0) / 700); scoreEl.textContent = String(Math.round(from + pts * p)); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
      ask.append(h('div', { class: 'why-box dz-why' },
        h('strong', null, hi ? 'Asli kahani' : 'What really happened'), h('p', null, k.why),
        h('a', { href: `#/atlas/${k.topic}`, class: 'small' }, hi ? 'Atlas mein padho' : 'Read the topic in Atlas')),
      h('button', { type: 'button', class: 'btn big', onclick: () => { if (last) end(run); else { run.i++; showCase(run); } } }, last ? (hi ? 'Result dekho' : 'See the result') : (hi ? 'Agla case' : 'Next case')));
      later(() => ask.lastChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 300);
    };

    el.replaceChildren(h('section', { class: 'dz-play' },
      h('div', { class: 'dz-top' },
        h('button', { type: 'button', class: 'btn ghost', onclick: intro }, hi ? 'Band karo' : 'Quit'),
        h('span', { class: 'small muted' }, `Case ${run.i + 1}/${run.cases.length}`), hearts, h('span', { class: 'dz-total' }, scoreEl, ptsEl)),
      h('article', { class: 'dz-file' },
        h('div', { class: 'dz-img' }, h('img', { src: `media/topics/${k.topic}.webp`, alt: '', width: 720, height: 402, decoding: 'async' }), h('span', { class: 'case-no' }, `CASE #${String(CASES.indexOf(k) + 1).padStart(3, '0')}`)),
        h('h1', null, k.title), story,
        h('div', { class: 'clues' }, clueEls)),
      ask));

    // Typewriter story, then the question. Reduced motion: show at once.
    const txt = k.story;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { story.textContent = txt; askCulprit(); }
    else { let n = 0; const tick = () => { n += 2; story.textContent = txt.slice(0, n); if (n < txt.length) later(tick, 16); else askCulprit(); }; tick(); story.onclick = () => { n = txt.length; }; }
  }

  function over(run) { end(run, true); }

  function end(run, dead = false) {
    clear(); window.scrollTo(0, 0);
    const hi = hinglish(); const d = best();
    const newBest = run.score > d.best;
    d.best = Math.max(d.best, run.score); d.solved = [...new Set([...d.solved, ...run.solved])]; saveBest(d);
    const r = rankOf(run.score);
    if (!dead && run.score >= 380) confetti();
    el.replaceChildren(h('section', { class: 'dz-end card' },
      h('span', { class: `stamp ${dead ? 'fail' : 'solved'}` }, dead ? (hi ? 'LIVES KHATAM' : 'OUT OF LIVES') : 'CASE CLOSED'),
      h('h1', null, `${run.score} / ${RUN * 100}`),
      h('p', { class: 'lead' }, `${hi ? 'Rank' : 'Rank'}: `, h('strong', null, r[hi ? 'hi' : 'en'])),
      newBest ? h('p', { class: 'badge' }, hi ? 'Naya best score!' : 'New best score!') : null,
      h('p', { class: 'muted' }, hi ? `${run.solved.length} cases solve kiye. Total ${d.solved.length}/${CASES.length} cases khul chuke.` : `${run.solved.length} cases solved this run. ${d.solved.length}/${CASES.length} cases cracked so far.`),
      h('div', { class: 'hero-cta' },
        h('button', { type: 'button', class: 'btn big', onclick: start }, hi ? 'Phir se khelo' : 'Play again'),
        h('a', { class: 'btn ghost', href: '#/traps' }, 'Traps'))));
  }

  intro();
  return clear;
}
