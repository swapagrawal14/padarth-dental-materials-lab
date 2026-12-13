import { h } from '../ui/dom.js';
import { SETS } from '../data/sets.js';
import { hinglish } from '../ui/state.js';
import { reviewBadge } from '../atlas/parts.js';
import { recordAnswer } from '../ui/gamify.js';

// One question at a time. State lives here so a Hinglish toggle re-renders without losing the answer.
export function runQuiz(el, { questions, onDone, onExit, practice = false, timer = 0 }) {
  const results = [];
  // Mock test: a countdown; when it hits zero the round ends with what was answered.
  let left = timer; let tick = 0; let over = false;
  const clock = h('span', { class: 'clock', role: 'timer', 'aria-live': 'off' });
  const paint = () => { clock.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; clock.classList.toggle('low', left <= 60); };
  const finish = () => { if (over) return; over = true; clearInterval(tick); onDone(results); };
  if (timer) { paint(); tick = setInterval(() => { left--; paint(); if (left <= 0) finish(); }, 1000); }
  let i = 0;
  let chosen = null;

  const next = () => {
    if (i + 1 >= questions.length) return finish();
    i++; chosen = null; draw(true);
  };

  const answer = (k) => {
    if (chosen !== null) return;
    chosen = k;
    const correct = k === questions[i].answer;
    results.push({ q: questions[i], correct, xp: recordAnswer(questions[i], correct, { practice }).gained });
    draw(false);
  };

  function draw(focusQ) {
    const q = questions[i];
    const s = SETS.find((x) => x.n === q.set);
    const done = chosen !== null;
    const ok = done && chosen === q.answer;
    const opts = q.options.map((o, k) => {
      const cls = ['opt', done && k === q.answer ? 'right' : '', done && k === chosen && k !== q.answer ? 'wrong' : ''].join(' ').trim();
      return h('button', { type: 'button', class: cls, disabled: done, 'aria-pressed': done && k === chosen ? 'true' : 'false', onclick: () => answer(k) },
        h('span', { class: 'key', 'aria-hidden': 'true' }, String.fromCharCode(65 + k)), h('span', null, o),
        done && k === q.answer ? h('span', { class: 'sr' }, ' (correct answer)') : null);
    });
    const hi = hinglish();
    const root = h('section', { class: `trap-quiz${done ? (ok ? ' is-ok' : ' is-bad') : ''}`, style: `--c:${s.color}` },
      h('div', { class: 'quiz-top' },
        h('button', { type: 'button', class: 'btn ghost', onclick: onExit }, 'Quit'),
        timer ? clock : null,
        h('span', { class: 'progress', role: 'status' }, `Question ${i + 1} of ${questions.length}`)),
      h('div', { class: 'bar', 'aria-hidden': 'true' }, h('i', { style: `width:${(i / questions.length) * 100}%` })),
      h('div', { class: 'q-cover', 'aria-hidden': 'true' }, h('img', { src: `media/topics/${q.atlasId}.webp`, alt: '', width: 720, height: 402, decoding: 'async' })),
      h('div', { class: 'tags' },
        h('span', { class: 'set-tag' }, `Set ${s.n} · ${s.name}`),
        h('span', { class: 'badge pyq' }, 'PYQ-style'),
        q.bouncer ? h('span', { class: 'badge bouncer' }, 'Bouncer') : null,
        q.underReview ? reviewBadge() : null),
      h('h1', { class: 'q', tabindex: '-1', id: 'trap-q' }, q.q),
      h('div', { class: 'opts', role: 'group', 'aria-label': 'Answer options' }, opts),
      h('div', { class: 'feedback', 'aria-live': 'polite' },
        done ? [
          h('p', { class: `verdict ${ok ? 'ok' : 'bad'}` }, ok ? 'Correct' : `Wrong. Correct answer: ${q.options[q.answer]}`, ok && results[i].xp ? h('span', { class: 'xp-pop' }, `+${results[i].xp} XP`) : null),
          h('p', { class: 'why' }, q.why),
          h('div', { class: 'mnemonic' },
            h('strong', { class: 'tag' }, hi ? 'Mnemonic · Hinglish' : 'Mnemonic'),
            h('p', null, hi ? q.mnemonic.hi : q.mnemonic.en)),
          h('div', { class: 'actions' },
            h('a', { class: 'btn ghost', href: `#/atlas/${q.atlasId}` }, 'Read in Atlas'),
            h('button', { type: 'button', class: 'btn', id: 'trap-next', onclick: next }, i + 1 >= questions.length ? 'See score' : 'Next'))
        ] : null));
    el.replaceChildren(root);
    if (focusQ) document.getElementById('trap-q').focus({ preventScroll: true });
    else if (done) document.getElementById('trap-next').focus({ preventScroll: true });
  }

  const onToggle = () => draw(false);
  document.addEventListener('hinglish', onToggle);
  draw(true);
  return () => { over = true; clearInterval(tick); document.removeEventListener('hinglish', onToggle); };
}
