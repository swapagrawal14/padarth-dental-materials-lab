// Traps entry (#/traps). Routes between menu, quiz and end screen. Deep link: #/traps?mode=set&set=N
import { h } from '../ui/dom.js';
import { SETS } from '../data/sets.js';
import { TRAPS } from '../data/traps.js';
import { load, record } from './store.js';
import { pick, prepareOne } from './pick.js';
import { runQuiz } from './quiz.js';
import { renderEnd } from './end.js';
import { illus } from '../ui/illus.js';
import { hinglish } from '../ui/state.js';
import { TEASERS } from '../data/gamification.js';
import { recordRound } from '../ui/gamify.js';

const LABELS = { quick: 'Quick 10', set: 'Set-wise', wrong: 'Wrong-only retry', bouncer: 'Bouncers only', retry: 'Retry', mock: 'Mock test' };

export function renderTraps(el, { query = {} } = {}) {
  let stop = null;
  const end = () => { if (stop) { stop(); stop = null; } };

  function menu() {
    end();
    window.scrollTo(0, 0);
    const d = load();
    const wrongCount = d.wrong.length;
    const teaser = TEASERS.noWrong[hinglish() ? 'hi' : 'en'];
    const best = (m) => (d.best[m] ? `Best ${d.best[m].score}/${d.best[m].total}` : 'No score yet');
    const card = (m, title, text, extra, disabled) => h('button', { type: 'button', class: 'card mode', disabled, onclick: () => start(m, extra) },
      disabled ? illus('tray', 'mini') : null, h('h3', null, title), disabled ? h('p', null, h('strong', null, `${teaser[0]}. `), teaser[1]) : h('p', null, text), disabled ? null : h('span', { class: 'best small muted' }, best(m)));
    el.replaceChildren(h('section', { class: 'trap-menu' },
      h('p', { class: 'eyebrow' }, 'PYQ-style practice'),
      h('h1', null, 'Traps'),
      h('p', { class: 'lead' }, 'MDS-style bouncers with instant explanations. Questions are PYQ-style, written from the cheat codes.'),
      h('div', { class: 'modes' },
        card('quick', 'Quick 10', 'Ten random questions from all Sets.'),
        h('a', { class: 'card mode dz-mode', href: '#/disaster' }, h('h3', null, 'Lab Disaster'), h('p', null, 'Detective game: catch the culprit behind a failed case.'), h('span', { class: 'best small muted' }, 'Play')),
        h('a', { class: 'card mode dz-mode', href: '#/blitz' }, h('h3', null, 'Swipe Blitz'), h('p', null, '60 seconds of true or false. Swipe, combo, beat your best.'), h('span', { class: 'best small muted' }, 'Play')),
        h('a', { class: 'card mode dz-mode', href: '#/boss' }, h('h3', null, 'Set Boss Battles'), h('p', null, 'Pick a Set, beat its boss: HP bar, 3 hearts, combos and power-ups.'), h('span', { class: 'best small muted' }, 'Fight')),
        card('mock', 'Mock test', '25 questions, 15 minutes on the clock. Exam feel.'),
        card('bouncer', 'Bouncers only', `The ${TRAPS.filter((q) => q.bouncer).length} TRAP lines from the cheat codes.`),
        card('wrong', 'Wrong-only retry', wrongCount ? `${wrongCount} question${wrongCount > 1 ? 's' : ''} to fix.` : 'Retry what you got wrong.', null, !wrongCount)),
      h('h2', null, 'Set-wise'),
      h('p', { class: 'muted small' }, 'Each Set keeps its own best score.'),
      h('div', { class: 'setpick' }, SETS.map((s) => h('button', { type: 'button', class: 'set-btn', style: `--c:${s.color}`, onclick: () => start('set', { set: s.n }) },
        h('img', { class: 'card-ico cover', src: `media/covers/set${s.n}.webp`, alt: '', width: 64, height: 64, loading: 'lazy', decoding: 'async' }), h('span', { class: 'num' }, `SET ${s.n}`), h('span', null, s.name), h('span', { class: 'small muted' }, `${TRAPS.filter((q) => q.set === s.n).length} questions`),
        h('span', { class: 'small muted best' }, d.best.set[s.n] ? `Best ${d.best.set[s.n].score}/${d.best.set[s.n].total}` : 'No score yet'))))));
  }

  function start(mode, opts = {}) {
    end();
    const questions = pick(mode, { ...opts, wrongIds: load().wrong });
    if (!questions.length) return menu();
    play(mode, questions, opts);
  }

  function play(mode, questions, opts) {
    end();
    window.scrollTo(0, 0);
    stop = runQuiz(el, {
      questions,
      practice: mode === 'retry',
      timer: mode === 'mock' ? 15 * 60 : 0,
      onExit: menu,
      onDone: (results) => {
        end();
        window.scrollTo(0, 0);
        record(mode, results, opts.set);
        const bonus = recordRound(mode, results.filter((r) => r.correct).length, results.length).gained;
        renderEnd(el, {
          results, bonus, label: LABELS[mode],
          onRetryOne: (q) => play('retry', [prepareOne(q)], opts),
          onRetryAll: (qs) => play('retry', qs.map(prepareOne), opts),
          onMenu: menu,
        });
      },
    });
  }

  const n = Number(query.set);
  if (query.mode === 'set' && Number.isInteger(n) && n >= 1 && n <= 10) start('set', { set: n });
  else if (['quick', 'mock', 'bouncer', 'wrong'].includes(query.mode)) start(query.mode);
  else menu();
  return end;
}
